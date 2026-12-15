"""Deterministic grounding checks for Munshi's written answers.

The model writes the prose; this module decides whether that prose may be shown. Every number in
the answer (₹ amounts in Indian or Western grouping, decimals, lakh/crore/k shorthands, percentages)
must match a value from the query result, allowing only the rounding the answer itself shows.
Short Title-Case names in **bold** must appear in the result too. Nothing here calls a model.

If an answer fails, the agent asks the model to rewrite it once with the exact unsupported figures
listed; if it fails again, `fallback_answer` renders the result rows directly, which is grounded by
construction.
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass, field
from typing import Any

from munshi.warehouse import QueryResult

_MULTIPLIERS = {
    "lakh": 1e5, "lakhs": 1e5, "lac": 1e5, "lacs": 1e5, "l": 1e5,
    "crore": 1e7, "crores": 1e7, "cr": 1e7,
    "k": 1e3, "thousand": 1e3,
    "million": 1e6, "mn": 1e6, "m": 1e6,
    "billion": 1e9, "bn": 1e9,
}
_NUM_RE = re.compile(
    r"(?<![\w.])(?P<int>\d{1,3}(?:,\d{2,3})+|\d+)(?:\.(?P<dec>\d+))?"
    r"(?:\s*(?P<suf>lakhs?|lacs?|crores?|cr|thousand|million|billion|mn|bn|k|%)(?![a-z]))?",
    re.IGNORECASE,
)
_LIST_MARKER_RE = re.compile(r"^\s*(?:\d+[.)]|[-*+])\s+", re.MULTILINE)
_BOLD_RE = re.compile(r"\*\*(.+?)\*\*")
_ANY_NUM_RE = re.compile(r"\d+(?:\.\d+)?")


@dataclass
class Verification:
    """Outcome of checking one answer against its query result."""

    checked: int = 0
    unsupported: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.unsupported


def _is_number(v: Any) -> bool:
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def grounding_values(result: QueryResult, *texts: str | None) -> tuple[list[float], set[str]]:
    """Numbers and lowercase strings the answer may cite: result cells, plus numbers inside the
    question/assumption texts (so "top 3" or "in 2026" are allowed when the user said them)."""
    nums: list[float] = []
    strings: set[str] = set()
    for row in result.rows:
        for cell in row:
            if _is_number(cell):
                nums.append(float(cell))
            elif cell is not None:
                s = str(cell)
                strings.add(s.lower())
                nums.extend(float(m) for m in _ANY_NUM_RE.findall(s))  # "Rice 5kg", "2026-11"
    for t in texts:
        if t:
            nums.extend(float(m.replace(",", "")) for m in re.findall(r"\d[\d,]*(?:\.\d+)?", t))
    return nums, strings


def _matches(claim: float, decimals: int, unit: float, allowed: list[float]) -> bool:
    # the answer may round: "₹3.24 lakh" stands for anything within ±0.005 lakh
    tol = 0.5 * unit * (10 ** -decimals) + 1e-6 * max(1.0, abs(claim))
    return any(abs(v - claim) <= tol for v in allowed)


def verify_answer(answer: str, result: QueryResult, question: str = "", note: str | None = None) -> Verification:
    """Check every figure and bold name in `answer` against `result`."""
    allowed, strings = grounding_values(result, question, note)
    row_count = len(result.rows)
    text = _LIST_MARKER_RE.sub("", answer)
    rep = Verification()

    for m in _NUM_RE.finditer(text):
        raw = m.group(0).strip()
        int_part = m.group("int").replace(",", "")
        dec = m.group("dec") or ""
        suf = (m.group("suf") or "").lower()
        value = float(f"{int_part}.{dec}" if dec else int_part)
        decimals = len(dec)
        rep.checked += 1

        if suf == "%":
            ok = _matches(value, decimals, 1.0, allowed) or _matches(value / 100, decimals + 2, 1.0, allowed)
        elif suf in _MULTIPLIERS:
            unit = _MULTIPLIERS[suf]
            ok = _matches(value * unit, decimals, unit, allowed)
        else:
            ok = _matches(value, decimals, 1.0, allowed)
            # small counts derivable from the rows themselves ("3 products", "2 stores")
            if not ok and not dec and value <= max(row_count, 1) and "," not in m.group("int"):
                ok = True
        if not ok:
            rep.unsupported.append(raw)

    for m in _BOLD_RE.finditer(answer):
        span = m.group(1).strip().rstrip(".")
        words = span.split()
        if not words or len(words) > 4 or span.endswith(":") or any(ch.isdigit() for ch in span):
            continue
        if not all(w[:1].isupper() for w in words if w[:1].isalpha()):
            continue  # only name-like spans ("Meera Bhat", "Bengaluru")
        rep.checked += 1
        low = span.lower()
        if not any(low in s or s in low for s in strings) and low not in question.lower():
            rep.unsupported.append(span)
    return rep


# ---------- deterministic answers ----------
_MONEY_HINT = re.compile(r"revenue|amount|sales|price|total|value|cost|spend|income|net|gross|paid|bill", re.IGNORECASE)


def format_indian(n: float, decimals: int = 0) -> str:
    """1234567.5 -> '12,34,567' (Indian digit grouping)."""
    neg = n < 0
    n = abs(n)
    whole = round(n) if decimals == 0 else int(n)
    frac = f"{n:.{decimals}f}".split(".")[1] if decimals else ""
    s = str(whole)
    if len(s) > 3:
        head, tail = s[:-3], s[-3:]
        groups = []
        while len(head) > 2:
            groups.insert(0, head[-2:])
            head = head[:-2]
        if head:
            groups.insert(0, head)
        s = ",".join(groups) + "," + tail
    return ("-" if neg else "") + s + (f".{frac}" if frac else "")


def _fmt_cell(col: str, v: Any) -> str:
    if v is None:
        return "—"
    if _is_number(v):
        is_money = bool(_MONEY_HINT.search(col))
        decimals = 0 if float(v).is_integer() else 2
        s = format_indian(float(v), decimals)
        return f"₹{s}" if is_money else s
    return str(v).replace("|", "/")


def no_rows_answer(note: str | None = None) -> str:
    msg = "I ran the query on your data and **found no matching records**, so there's nothing to report."
    if note:
        msg += f"\n\n_How I read the question: {note}_"
    return msg + "\n\nCheck the spelling of names or the date range, or ask me which values exist."


def fallback_answer(result: QueryResult, max_rows: int = 15) -> str:
    """A table of the actual result rows: always grounded, used when prose can't be verified."""
    cols = result.columns
    if len(result.rows) == 1 and len(cols) == 1:
        return f"**{cols[0].replace('_', ' ')}**: **{_fmt_cell(cols[0], result.rows[0][0])}**"
    lines = ["Here is exactly what your data shows:", ""]
    lines.append("| " + " | ".join(c.replace("_", " ") for c in cols) + " |")
    lines.append("|" + "---|" * len(cols))
    for row in result.rows[:max_rows]:
        lines.append("| " + " | ".join(_fmt_cell(c, v) for c, v in zip(cols, row, strict=False)) + " |")
    if len(result.rows) > max_rows:
        lines.append("")
        lines.append(f"_Showing {max_rows} of {len(result.rows)} rows; open Results below for all of them._")
    return "\n".join(lines)


def is_empty(result: QueryResult) -> bool:
    return not result.rows or all(all(c is None for c in row) for row in result.rows)
