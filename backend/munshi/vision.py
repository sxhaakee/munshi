"""Turn a photo of a bill, register page or printed table into rows, without inventing anything.

A vision model (free Qwen on Groq by default, Gemini as fallback) is asked to transcribe exactly what
is printed. Its output is never trusted on its own:
  - cells it could not read come back empty and are listed, not guessed;
  - every row is re-checked in code (qty × rate = amount) and the items are summed against the
    printed total, and mismatches are reported cell by cell;
  - nothing is saved here: the user reviews and edits the table, then it is uploaded as a CSV
    through the normal dataset path (PII detection, plan limits, storage).
"""

from __future__ import annotations

import base64
import json
import logging
import re
from dataclasses import asdict, dataclass, field
from typing import Any

import httpx

from munshi.config import Settings

log = logging.getLogger(__name__)

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_IMAGE_BYTES = 6 * 1024 * 1024

_PROMPT = """You are transcribing a photo of a business document (a bill, invoice, stock register, khata
page or printed table) into a table. Accuracy matters more than completeness.

Return ONLY JSON:
{"title": "<short name for this data, e.g. 'Shree Ganesh bill 14 Nov 2026'>",
 "columns": ["<header as printed>", ...],
 "rows": [["<cell exactly as printed>", ...], ...],
 "printed_totals": [{"label": "<e.g. TOTAL, Grand Total>", "column": "<column name>", "value": "<as printed>"}],
 "unreadable": ["<row number> / <column>: <why>", ...]}

Rules:
- Copy every value exactly as printed. Do NOT calculate, add up, correct, convert or complete anything.
- If a cell is blurred, cut off or uncertain, put "" in that cell and list it in "unreadable".
- Put total / subtotal / tax summary lines in "printed_totals", not in "rows".
- Keep words in their original language and script. Numbers: digits only, without currency symbols or
  thousands separators (1,927 -> 1927); keep decimals.
- If the image has no table of business data, return {"columns": [], "rows": [], "unreadable": ["no table found"]}.
"""


@dataclass
class Extraction:
    title: str
    columns: list[str]
    rows: list[list[str]]
    warnings: list[str] = field(default_factory=list)
    checks: list[str] = field(default_factory=list)  # passed deterministic checks, shown as ✓
    model: str = ""

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class VisionError(RuntimeError):
    """The image could not be read (provider down, not configured, or no table)."""


def _call_groq(settings: Settings, image: bytes, mime: str) -> tuple[str, str]:
    data_url = f"data:{mime};base64,{base64.b64encode(image).decode()}"
    r = httpx.post(
        "https://api.groq.com/openai/v1/chat/completions",
        headers={"Authorization": f"Bearer {settings.groq_api_key}"},
        json={
            "model": settings.vision_model,
            "temperature": 0,
            "response_format": {"type": "json_object"},
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": _PROMPT},
                        {"type": "image_url", "image_url": {"url": data_url}},
                    ],
                }
            ],
        },
        timeout=90,
    )
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"], settings.vision_model


def _call_gemini(settings: Settings, image: bytes, mime: str) -> tuple[str, str]:
    model = "gemini-2.5-flash"
    r = httpx.post(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        headers={"x-goog-api-key": settings.google_api_key or ""},
        json={
            "contents": [
                {
                    "parts": [
                        {"text": _PROMPT},
                        {"inline_data": {"mime_type": mime, "data": base64.b64encode(image).decode()}},
                    ]
                }
            ],
            "generationConfig": {"temperature": 0, "responseMimeType": "application/json"},
        },
        timeout=90,
    )
    r.raise_for_status()
    return r.json()["candidates"][0]["content"]["parts"][0]["text"], model


def _parse(raw: str) -> dict[str, Any]:
    text = raw.strip()
    fence = re.match(r"^```(?:json)?\s*(.*?)\s*```$", text, re.DOTALL)
    if fence:
        text = fence.group(1)
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        raise VisionError("The reader didn't return a table.")
    return json.loads(text[start : end + 1])


_NUM = re.compile(r"^-?\d+(?:\.\d+)?$")


def _num(cell: str) -> float | None:
    s = str(cell).replace(",", "").replace("₹", "").replace("Rs.", "").replace("Rs", "").strip()
    return float(s) if _NUM.match(s) else None


def _find(columns: list[str], *names: str) -> int | None:
    for i, c in enumerate(columns):
        low = c.lower()
        if any(n in low for n in names):
            return i
    return None


def _fmt(v: float) -> str:
    return str(int(v)) if float(v).is_integer() else f"{v:.2f}"


def audit(columns: list[str], rows: list[list[str]], printed_totals: list[dict[str, str]]) -> tuple[list[str], list[str]]:
    """Deterministic checks on a transcribed table: (warnings, passed checks)."""
    warnings: list[str] = []
    checks: list[str] = []
    qty = _find(columns, "qty", "quantity", "nos", "pcs", "मात्रा")
    rate = _find(columns, "rate", "price", "mrp", "dar", "दर")
    amount = _find(columns, "amount", "amt", "total", "value", "rakam", "राशि")

    if qty is not None and rate is not None and amount is not None and len({qty, rate, amount}) == 3:
        bad = 0
        for i, row in enumerate(rows, 1):
            q, r, a = (_num(row[j]) if j < len(row) else None for j in (qty, rate, amount))
            if q is None or r is None or a is None:
                continue
            if abs(q * r - a) > 0.51:
                bad += 1
                warnings.append(f"Row {i}: {_fmt(q)} × {_fmt(r)} = {_fmt(q * r)}, but the photo shows {_fmt(a)}.")
        if not bad:
            checks.append("Every row's quantity × rate matches its amount.")

    for t in printed_totals or []:
        col = _find(columns, str(t.get("column", "")).lower()) if t.get("column") else amount
        printed = _num(str(t.get("value", "")))
        if col is None or printed is None:
            continue
        values = [_num(row[col]) for row in rows if col < len(row)]
        if any(v is None for v in values):
            warnings.append(f"Couldn't check the printed {t.get('label', 'total')}: some {columns[col]} cells are unreadable.")
            continue
        total = sum(v for v in values if v is not None)
        label = t.get("label") or "total"
        if abs(total - printed) <= 0.51:
            checks.append(f"Items add up to the printed {label} ({_fmt(printed)}).")
        else:
            warnings.append(f"Items add up to {_fmt(total)}, but the printed {label} is {_fmt(printed)}. Check each row.")
    return warnings, checks


def extract_table(settings: Settings, image: bytes, mime: str) -> Extraction:
    """Read a table from an image. Raises VisionError if no provider can read it."""
    if mime not in ALLOWED_TYPES:
        raise VisionError("Please upload a JPG, PNG or WebP photo.")
    if len(image) > MAX_IMAGE_BYTES:
        raise VisionError("That photo is over 6 MB. Try a smaller one.")

    providers = []
    if settings.groq_api_key:
        providers.append(_call_groq)
    if settings.google_api_key:
        providers.append(_call_gemini)
    if not providers:
        raise VisionError("Photo reading isn't set up on this server yet.")

    last: Exception | None = None
    for call in providers:
        try:
            raw, model = call(settings, image, mime)
            data = _parse(raw)
            break
        except Exception as exc:  # noqa: BLE001 - try the next provider
            log.warning("vision provider failed: %s", exc)
            last = exc
    else:
        raise VisionError("Couldn't read the photo right now. Please try again in a minute.") from last

    columns = [str(c).strip() or f"column_{i + 1}" for i, c in enumerate(data.get("columns") or [])]
    if not columns:
        raise VisionError(
            "This photo doesn't look like a bill or register, so there's nothing to read. "
            "Try a straight, well-lit photo of one bill, invoice or ledger page."
        )
    width = len(columns)
    rows = [[("" if c is None else str(c)).strip() for c in (r + [""] * width)[:width]] for r in data.get("rows") or [] if isinstance(r, list)]
    rows = [r for r in rows if any(r)]
    if not rows:
        raise VisionError(
            "I could see headings but no rows to read. Try a closer, straighter photo of the page."
        )
    warnings, checks = audit(columns, rows, data.get("printed_totals") or [])
    warnings = [f"Couldn't read: {u}" for u in (data.get("unreadable") or []) if str(u).strip()] + warnings
    title = str(data.get("title") or "photo_table").strip()[:60]
    return Extraction(title=title, columns=columns, rows=rows, warnings=warnings, checks=checks, model=model)


def transcribe_audio(settings: Settings, audio: bytes, filename: str, mime: str) -> str:
    """Speech to text with Whisper on Groq (free tier). Hindi, English and Hinglish."""
    if not settings.groq_api_key:
        raise VisionError("Voice input isn't set up on this server yet.")
    r = httpx.post(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        headers={"Authorization": f"Bearer {settings.groq_api_key}"},
        data={
            "model": settings.speech_model,
            "temperature": "0",
            "response_format": "json",
            "prompt": "Sales, kirana, revenue, store, product, Bengaluru, Mangaluru. Hindi and English mixed.",
        },
        files={"file": (filename, audio, mime)},
        timeout=60,
    )
    r.raise_for_status()
    return str(r.json().get("text", "")).strip()
