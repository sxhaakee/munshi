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


def _coerce_date_columns(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    for col in out.columns:
        series = out[col]
        if not (pd.api.types.is_object_dtype(series) or pd.api.types.is_string_dtype(series)):
            continue
        non_null = series.dropna()
        if non_null.empty:
            continue
        as_str = non_null.astype(str).str.strip()
        if as_str.map(lambda s: bool(_ISO_DATE_RE.match(s))).all():
            try:
                out[col] = pd.to_datetime(series, format="%Y-%m-%d").dt.date
            except (ValueError, TypeError):
                continue
    return out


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
    prepared = _coerce_date_columns(df)

    con = duckdb.connect(str(path))
    try:
        con.register("_munshi_ingest_df", prepared)
        con.execute(f"CREATE OR REPLACE TABLE {_quote_ident(safe_table)} AS SELECT * FROM _munshi_ingest_df")
        con.unregister("_munshi_ingest_df")
        profile = _profile_table(con, safe_table)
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
