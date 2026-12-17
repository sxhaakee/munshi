"""DuckDB warehouse ingestion, PII detection, profiling, and read-only querying."""

from __future__ import annotations

import datetime
import io
import logging
import math
import re
from dataclasses import dataclass, field
from decimal import Decimal
from pathlib import Path
from typing import Any

import duckdb
import pandas as pd

logger = logging.getLogger(__name__)

_PII_NAME_TOKENS = {
    "email",
    "e_mail",
    "mail",
    "phone",
    "mobile",
    "telephone",
    "cell",
    "aadhaar",
    "aadhar",
    "pan",
    "ssn",
    "passport",
}
_PII_NAME_SUBSTRINGS = ("email", "e_mail", "phone", "mobile", "aadhaar", "aadhar", "passport")

_EMAIL_RE = re.compile(r"^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$")
_PHONE_RE = re.compile(r"^(?:\+91|91|0)?[6-9]\d{9}$")
_AADHAAR_RE = re.compile(r"^[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}$")
_PAN_RE = re.compile(r"^[A-Z]{5}\d{4}[A-Z]$")
_ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


@dataclass
class ColumnProfile:
    """Metadata and non-PII sample values for a single warehouse column."""

    name: str
    dtype: str
    pii: bool
    samples: list[str]
    # Grounding facts for the SQL writer: every distinct value of a small text column, and the
    # min/max of date and numeric columns. Never filled for PII columns.
    values: list[str] = field(default_factory=list)
    value_range: tuple[str, str] | None = None


@dataclass
class TableProfile:
    """Metadata profile for an ingested DuckDB table."""

    name: str
    row_count: int
    columns: list[ColumnProfile]
    notes: list[str] = field(default_factory=list)  # what upload cleaning interpreted
    structured_notes: list[dict[str, str]] = field(default_factory=list)  # same, for translated UI


@dataclass
class QueryResult:
    """JSON-serializable result returned by read-only query execution."""

    columns: list[str]
    rows: list[list[Any]]
    truncated: bool


MAX_LISTED_VALUES = 60
_NUMERIC_TYPES = {"TINYINT", "SMALLINT", "INTEGER", "BIGINT", "HUGEINT", "FLOAT", "DOUBLE", "REAL"}


def sanitize_table_name(name: str) -> str:
    """Normalize a user-supplied table name into a safe SQL identifier."""
    cleaned = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    if not cleaned:
        return "t"
    if cleaned[0].isdigit():
        return f"t_{cleaned}"
    return cleaned


def _is_pii_column_name(name: str) -> bool:
    lower = name.lower()
    tokens = set(re.split(r"[^a-z0-9]+", lower))
    if tokens & _PII_NAME_TOKENS:
        return True
    return any(sub in lower for sub in _PII_NAME_SUBSTRINGS)


def _is_pii_value(value: Any) -> bool:
    if value is None:
        return False
    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value) or not value.is_integer():
            return False
        text = str(int(value))
    else:
        text = str(value).strip()
    if not text:
        return False
    if _EMAIL_RE.match(text) or _AADHAAR_RE.match(text) or _PAN_RE.match(text):
        return True
    compact = re.sub(r"[\s()-]+", "", text)
    return bool(_PHONE_RE.match(compact))


_DATE_FORMATS = (
    "%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y", "%d/%m/%y", "%d-%m-%y",
    "%m/%d/%Y", "%m-%d-%Y", "%d %b %Y", "%d-%b-%Y", "%d %B %Y", "%d-%b-%y", "%b %d, %Y",
)
_DATEISH_RE = re.compile(r"^\s*(\d{1,4}[/.\-]\d{1,2}[/.\-]\d{2,4}|\d{1,2}[\s\-][A-Za-z]{3,9}[\s\-,]+\d{2,4}|[A-Za-z]{3,9}\s\d{1,2},\s\d{4})\s*$")
_MONEY_JUNK_RE = re.compile(r"(?i)(₹|rs\.?|inr|/-|,|\s)")


def _clean_name(name: Any, i: int, seen: set[str]) -> str:
    base = re.sub(r"\W+", "_", str(name).strip().lower(), flags=re.UNICODE).strip("_") or f"column_{i + 1}"
    if base[0].isdigit():
        base = f"c_{base}"
    out, n = base, 2
    while out in seen:
        out, n = f"{base}_{n}", n + 1
    seen.add(out)
    return out


def _parse_numbers(series: pd.Series) -> pd.Series | None:
    """'₹1,260', 'Rs. 1,23,456/-', '(500)' -> numbers, if nearly every value is one."""
    text = series.dropna().astype(str).str.strip()
    text = text[text != ""]
    if text.empty or not text.str.contains(r"\d").all():
        return None
    cleaned = series.astype("string").str.strip()
    negative = cleaned.str.match(r"^\(.*\)$", na=False)
    cleaned = cleaned.str.replace(r"[()]", "", regex=True).str.replace(_MONEY_JUNK_RE, "", regex=True)
    nums = pd.to_numeric(cleaned.replace("", pd.NA), errors="coerce")
    if nums.notna().sum() < 0.95 * len(text):
        return None
    nums = nums.where(~negative, -nums)
    if (nums.dropna() % 1 == 0).all():
        return nums.astype("Int64")
    return nums.astype("float64")


def _parse_dates(series: pd.Series) -> tuple[pd.Series, str] | None:
    text = series.dropna().astype(str).str.strip()
    text = text[text != ""]
    if text.empty or text.map(lambda v: bool(_DATEISH_RE.match(v))).mean() < 0.9:
        return None
    # Day-first is the Indian default; switch to month-first only if the data proves it.
    parts = text.str.extract(r"^(\d{1,2})[/.\-](\d{1,2})[/.\-]")
    first = pd.to_numeric(parts[0], errors="coerce")
    second = pd.to_numeric(parts[1], errors="coerce")
    month_first = bool((second > 12).any() and not (first > 12).any())
    formats = [f for f in _DATE_FORMATS if not (month_first and f.startswith("%d/%m"))]
    if month_first:
        formats.insert(0, "%m/%d/%Y")
    best, best_fmt, best_hits = None, "", 0
    for fmt in formats:
        parsed = pd.to_datetime(series.astype("string").str.strip(), format=fmt, errors="coerce")
        hits = int(parsed.notna().sum())
        if hits > best_hits:
            best, best_fmt, best_hits = parsed, fmt, hits
    if best is None or best_hits < 0.9 * len(text):
        return None
    return best.dt.date, best_fmt


_FMT_CODE = {"%m/%d/%Y": "mdy", "%m-%d-%Y": "mdy", "%Y-%m-%d": "ymd"}
_FMT_LABEL = {"%d/%m/%Y": "day/month/year", "%d-%m-%Y": "day-month-year", "%d.%m.%Y": "day.month.year",
              "%d/%m/%y": "day/month/year", "%d-%m-%y": "day-month-year", "%m/%d/%Y": "month/day/year",
              "%m-%d-%Y": "month-day-year", "%Y-%m-%d": "year-month-day"}


def clean_dataframe(df: pd.DataFrame) -> tuple[pd.DataFrame, list[str]]:
    """Make an uploaded sheet queryable and say what was interpreted.

    Renames headers to safe identifiers, reads Indian-format dates and ₹/comma amounts as real
    dates and numbers. Returns the cleaned frame and human-readable notes."""
    notes: list[str] = []
    structured_notes: list[dict[str, str]] = []
    seen: set[str] = set()
    out = df.copy()
    out.columns = [_clean_name(c, i, seen) for i, c in enumerate(df.columns)]
    out = out.dropna(how="all")
    for orig, col in zip(df.columns, out.columns, strict=False):
        series = out[col]
        if pd.api.types.is_datetime64_any_dtype(series):
            if (series.dropna().dt.normalize() == series.dropna()).all():
                out[col] = series.dt.date
            continue
        if not (pd.api.types.is_object_dtype(series) or pd.api.types.is_string_dtype(series)):
            continue
        dates = _parse_dates(series)
        if dates is not None:
            out[col], fmt = dates
            if fmt != "%Y-%m-%d":
                notes.append(f"Read “{orig}” as dates ({_FMT_LABEL.get(fmt, fmt)}).")
                structured_notes.append({"kind": "dates", "col": str(orig), "fmt": _FMT_CODE.get(fmt, "dmy")})
            continue
        nums = _parse_numbers(series)
        if nums is not None:
            had_symbols = series.dropna().astype(str).str.contains(r"₹|[Rr]s|,|/-|\(").any()
            out[col] = nums
            if had_symbols:
                notes.append(f"Read “{orig}” as numbers (removed ₹, commas and symbols).")
                structured_notes.append({"kind": "numbers", "col": str(orig)})
    out.attrs["structured_notes"] = structured_notes
    return out, notes


def _coerce_date_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Kept for callers that only need the cleaned frame."""
    return clean_dataframe(df)[0]


def _quote_ident(ident: str) -> str:
    return '"' + ident.replace('"', '""') + '"'


def _profile_table(con: duckdb.DuckDBPyConnection, table_name: str) -> TableProfile:
    q_table = _quote_ident(table_name)
    row_count = int(con.execute(f"SELECT COUNT(*) FROM {q_table}").fetchone()[0])
    described = con.execute(f"DESCRIBE {q_table}").fetchall()

    columns: list[ColumnProfile] = []
    for col_name, col_type, *_ in described:
        pii = _is_pii_column_name(col_name)
        samples: list[str] = []
        if not pii:
            q_col = _quote_ident(col_name)
            raw_vals = con.execute(
                f"SELECT {q_col} FROM {q_table} WHERE {q_col} IS NOT NULL LIMIT 200"
            ).fetchall()
            values = [r[0] for r in raw_vals]
            if any(_is_pii_value(v) for v in values):
                pii = True
            else:
                seen: set[str] = set()
                for val in values:
                    s = _serialize_scalar(val)
                    text = str(s)
                    if text not in seen:
                        seen.add(text)
                        samples.append(text[:100])
                        if len(samples) >= 5:
                            break
        values: list[str] = []
        value_range: tuple[str, str] | None = None
        if not pii:
            q_col = _quote_ident(col_name)
            dtype = str(col_type).upper()
            if dtype.startswith(("VARCHAR", "TEXT", "STRING")):
                n_distinct = con.execute(f"SELECT COUNT(DISTINCT {q_col}) FROM {q_table}").fetchone()[0]
                if 0 < n_distinct <= MAX_LISTED_VALUES:
                    distinct = [
                        r[0]
                        for r in con.execute(
                            f"SELECT DISTINCT {q_col} FROM {q_table} WHERE {q_col} IS NOT NULL ORDER BY 1"
                        ).fetchall()
                    ]
                    if not any(_is_pii_value(v) for v in distinct):
                        values = [str(v)[:80] for v in distinct]
            elif dtype.startswith(("DATE", "TIMESTAMP")) or dtype in _NUMERIC_TYPES:
                lo, hi = con.execute(f"SELECT MIN({q_col}), MAX({q_col}) FROM {q_table}").fetchone()
                if lo is not None and hi is not None:
                    value_range = (str(_serialize_scalar(lo)), str(_serialize_scalar(hi)))
        columns.append(
            ColumnProfile(
                name=col_name, dtype=str(col_type), pii=pii, samples=samples, values=values, value_range=value_range
            )
        )

    return TableProfile(name=table_name, row_count=row_count, columns=columns)


def _ingest_dataframe(db_path: str | Path, table: str, df: pd.DataFrame) -> TableProfile:
    path = Path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    safe_table = sanitize_table_name(table)
    prepared, notes = clean_dataframe(df)

    con = duckdb.connect(str(path))
    try:
        con.register("_munshi_ingest_df", prepared)
        con.execute(f"CREATE OR REPLACE TABLE {_quote_ident(safe_table)} AS SELECT * FROM _munshi_ingest_df")
        con.unregister("_munshi_ingest_df")
        profile = _profile_table(con, safe_table)
        profile.notes = notes
        profile.structured_notes = list(prepared.attrs.get("structured_notes", []))
    finally:
        con.close()

    logger.info("Ingested table %s (%d rows) into %s", safe_table, profile.row_count, path)
    return profile


def ingest_csv(db_path: str | Path, table: str, data: bytes) -> TableProfile:
    """Ingest raw CSV bytes into a DuckDB table (create or replace) and return its profile."""
    df = pd.read_csv(io.BytesIO(data))
    return _ingest_dataframe(db_path, table, df)


def ingest_file(db_path: str | Path, table: str, filename: str, data: bytes) -> TableProfile:
    """Ingest a .csv or .xlsx file into a DuckDB table and return its profile."""
    suffix = Path(filename).suffix.lower()
    if suffix == ".csv":
        return ingest_csv(db_path, table, data)
    if suffix == ".xlsx":
        df = pd.read_excel(io.BytesIO(data), engine="openpyxl")
        return _ingest_dataframe(db_path, table, df)
    raise ValueError(f"Unsupported file type: {suffix or '<none>'}")


def list_tables(db_path: str | Path) -> list[TableProfile]:
    """Return profiles for all tables in the DuckDB database, opened read-only."""
    path = Path(db_path)
    if not path.exists():
        return []
    con = duckdb.connect(str(path), read_only=True)
    try:
        rows = con.execute("SHOW TABLES").fetchall()
        return [_profile_table(con, row[0]) for row in rows]
    finally:
        con.close()


def _serialize_scalar(value: Any) -> Any:
    if value is None:
        return None
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, str)):
        return value
    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value):
            return None
        return value
    if isinstance(value, Decimal):
        if value == value.to_integral_value():
            return int(value)
        return float(value)
    if isinstance(value, (datetime.datetime, datetime.date, datetime.time)):
        return value.isoformat()
    if isinstance(value, datetime.timedelta):
        return str(value)
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    if isinstance(value, (list, tuple)):
        return [_serialize_scalar(item) for item in value]
    if isinstance(value, dict):
        return {str(k): _serialize_scalar(v) for k, v in value.items()}
    return str(value)


def run_readonly(db_path: str | Path, sql: str, max_rows: int = 1000) -> QueryResult:
    """Execute SQL against DuckDB opened read_only=True and return JSON-serializable rows.

    Defence in depth behind sql_guard: the connection itself cannot read files, reach the
    network, load extensions or change its own settings, and is capped in memory.
    """
    con = duckdb.connect(
        str(db_path),
        read_only=True,
        config={
            "enable_external_access": False,
            "autoload_known_extensions": False,
            "autoinstall_known_extensions": False,
            "memory_limit": "1GB",
            "threads": 2,
        },
    )
    con.execute("SET lock_configuration = true")
    try:
        cur = con.execute(sql)
        columns = [desc[0] for desc in (cur.description or [])]
        fetched = cur.fetchmany(max_rows + 1)
        truncated = len(fetched) > max_rows
        rows = [[_serialize_scalar(cell) for cell in row] for row in fetched[:max_rows]]
        return QueryResult(columns=columns, rows=rows, truncated=truncated)
    finally:
        con.close()


_MONEY_NAME_RE = re.compile(r"amount|amt|rakam|revenue|sales|total|price|value|bill|paid|net|gross|income|kimat|राशि|रकम", re.IGNORECASE)
_CATEGORY_HINT_RE = re.compile(r"item|product|saman|samaan|category|city|store|branch|customer|grahak|party|payment|mode|brand|sku|name", re.IGNORECASE)


def first_look(db_path: str | Path, profile: TableProfile) -> dict[str, Any]:
    """Deterministic facts about a fresh upload and questions it can answer (no LLM involved)."""
    cols = profile.columns
    q = _quote_ident
    date_col = next((c for c in cols if c.dtype.upper().startswith(("DATE", "TIMESTAMP")) and c.value_range), None)
    numeric = [c for c in cols if c.dtype.upper() in _NUMERIC_TYPES and not c.pii]
    money = next((c for c in numeric if _MONEY_NAME_RE.search(c.name)), None)
    money = money or next((c for c in numeric if not c.name.endswith("id") and c.name not in {"qty", "quantity"}), None)
    cats = [c for c in cols if c.values and not c.pii]
    cat = next((c for c in cats if _CATEGORY_HINT_RE.search(c.name)), cats[0] if cats else None)

    structured: dict[str, Any] = {"rows": profile.row_count, "notes": profile.structured_notes, "suggestions": []}
    facts: list[str] = [f"{profile.row_count:,} rows"]
    if date_col and date_col.value_range:
        facts.append(f"{date_col.name}: {date_col.value_range[0]} to {date_col.value_range[1]}")
        structured["range"] = {"col": date_col.name, "from": date_col.value_range[0], "to": date_col.value_range[1]}
    total = None
    if money:
        res = run_readonly(db_path, f"SELECT SUM({q(money.name)}) FROM {q(profile.name)}")
        total = res.rows[0][0] if res.rows else None
        if total is not None:
            from munshi.grounding import format_indian

            value = format_indian(float(total), 0 if float(total).is_integer() else 2)
            facts.append(f"total {money.name.replace('_', ' ')}: {value}")
            structured["total"] = {"col": money.name.replace("_", " "), "value": value}
    label = lambda c: c.name.replace("_", " ")
    suggestions: list[str] = []
    sug: list[dict[str, str]] = []
    if money and cat:
        suggestions.append(f"Top 5 {label(cat)} by {label(money)}")
        sug.append({"kind": "top", "cat": label(cat), "money": label(money)})
    if money and date_col:
        suggestions.append(f"{label(money).capitalize()} by month")
        sug.append({"kind": "month", "money": label(money)})
    if money and len(cats) > 1:
        other = next(c for c in cats if c is not cat)
        suggestions.append(f"{label(money).capitalize()} by {label(other)}")
        sug.append({"kind": "by", "cat": label(other), "money": label(money)})
    if not suggestions and cat:
        suggestions.append(f"How many rows for each {label(cat)}?")
        sug.append({"kind": "count", "cat": label(cat)})
    structured["suggestions"] = sug[:3]
    return {"facts": facts, "notes": profile.notes, "suggestions": suggestions[:3], "structured": structured}
