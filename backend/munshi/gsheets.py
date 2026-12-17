"""Import a Google Sheet that is shared as "Anyone with the link" through its CSV export.

Only Google's own hosts are ever contacted (the URL is rebuilt from the sheet id, never fetched as
given), so a pasted link can't be used to reach other servers. Sheets that need sign-in come back
as an HTML page and are refused with sharing instructions.
"""

from __future__ import annotations

import re
from urllib.parse import parse_qs, urlparse

import httpx

_ID_RE = re.compile(r"/spreadsheets/d/([a-zA-Z0-9_-]{20,})")


class SheetImportError(ValueError):
    """The link isn't a readable Google Sheet."""


def parse_sheet_url(url: str) -> tuple[str, str]:
    """Return (sheet_id, gid) from any Google Sheets link."""
    parsed = urlparse(url.strip())
    if parsed.scheme != "https" or parsed.hostname != "docs.google.com":
        raise SheetImportError("Paste a link that starts with https://docs.google.com/spreadsheets/")
    m = _ID_RE.search(parsed.path)
    if not m:
        raise SheetImportError("That doesn't look like a Google Sheets link.")
    gid = parse_qs(parsed.query).get("gid", [""])[0] or parse_qs(parsed.fragment).get("gid", [""])[0] or "0"
    if not gid.isdigit():
        gid = "0"
    return m.group(1), gid


def fetch_google_sheet_csv(url: str, max_bytes: int) -> tuple[str, bytes]:
    """Download one tab as CSV. Returns (table name, csv bytes)."""
    sheet_id, gid = parse_sheet_url(url)
    export = f"https://docs.google.com/spreadsheets/d/{sheet_id}/export?format=csv&gid={gid}"

    def _check_redirect(response: httpx.Response) -> None:
        host = response.next_request.url.host if response.next_request else ""
        if response.is_redirect and not (
            host == "docs.google.com" or host.endswith(".googleusercontent.com")
        ):
            raise SheetImportError("Google sent the request somewhere unexpected; please try again.")

    hooks = {"response": [_check_redirect]}
    with (
        httpx.Client(timeout=30, follow_redirects=True, max_redirects=5, event_hooks=hooks) as client,
        client.stream("GET", export) as r,
    ):
        if r.status_code in (401, 403, 404) or "text/html" in r.headers.get("content-type", ""):
            raise SheetImportError(
                "Munshi can't open that sheet. In Google Sheets: Share → General access → "
                "Anyone with the link (Viewer), then paste the link again."
            )
        r.raise_for_status()
        chunks, size = [], 0
        for chunk in r.iter_bytes():
            size += len(chunk)
            if size > max_bytes:
                raise SheetImportError("That sheet is over 20 MB. Import one tab or fewer rows.")
            chunks.append(chunk)
    data = b"".join(chunks)
    if not data.strip():
        raise SheetImportError("That sheet tab is empty.")
    return f"google_sheet_{sheet_id[:6].lower()}", data
