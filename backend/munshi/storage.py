"""Durable copies of each user's DuckDB warehouse in Supabase Storage.

Free hosts (Render free, Koyeb, HF Spaces) have no persistent disk: local files vanish when the
instance sleeps or redeploys. The local file stays the working copy (DuckDB needs a real file);
this module uploads it after every change and downloads it when a fresh instance needs it.

Uses the Storage REST API with the project's secret (service) key, server-side only. The private
bucket is created on first use. New `sb_secret_…` keys go in the `apikey` header; legacy JWT
service keys are also sent as a Bearer token.
"""

from __future__ import annotations

import logging
from pathlib import Path

import httpx

log = logging.getLogger(__name__)


class WarehouseStore:
    """Mirror of `<user_id>.duckdb` files in a private Supabase Storage bucket."""

    def __init__(self, supabase_url: str, secret_key: str, bucket: str = "warehouses", timeout: float = 60.0):
        self.base = supabase_url.rstrip("/") + "/storage/v1"
        self.bucket = bucket
        self.headers = {"apikey": secret_key}
        if secret_key.startswith("eyJ"):  # legacy JWT service_role key
            self.headers["Authorization"] = f"Bearer {secret_key}"
        self.client = httpx.Client(timeout=timeout, headers=self.headers)
        self._bucket_ready = False

    def _ensure_bucket(self) -> None:
        if self._bucket_ready:
            return
        r = self.client.post(
            f"{self.base}/bucket", json={"id": self.bucket, "name": self.bucket, "public": False}
        )
        # 200 created; 400/409 "already exists" is fine too
        if r.status_code not in (200, 201, 400, 409):
            r.raise_for_status()
        self._bucket_ready = True

    def _object(self, name: str) -> str:
        return f"{self.base}/object/{self.bucket}/{name}"

    def upload(self, path: Path) -> None:
        """Upload (upsert) the local file under its file name."""
        if not path.exists():
            return
        self._ensure_bucket()
        r = self.client.post(
            self._object(path.name),
            content=path.read_bytes(),
            headers={"x-upsert": "true", "Content-Type": "application/octet-stream"},
        )
        r.raise_for_status()

    def download(self, path: Path) -> bool:
        """Fetch the remote copy into `path`. Returns False when there is none yet."""
        self._ensure_bucket()
        r = self.client.get(self._object(path.name))
        if r.status_code in (400, 404):
            return False
        r.raise_for_status()
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(path.suffix + ".part")
        tmp.write_bytes(r.content)
        tmp.replace(path)
        return True
