"""Supabase Storage mirror of per-user warehouses (used on free hosts with no persistent disk)."""

from __future__ import annotations

import httpx
import respx

from munshi.storage import WarehouseStore

URL = "https://proj.supabase.co"
OBJ = f"{URL}/storage/v1/object/warehouses/u1.duckdb"


@respx.mock
def test_upload_creates_bucket_and_upserts(tmp_path):
    bucket = respx.post(f"{URL}/storage/v1/bucket").mock(return_value=httpx.Response(409))
    put = respx.post(OBJ).mock(return_value=httpx.Response(200, json={"Key": "warehouses/u1.duckdb"}))
    f = tmp_path / "u1.duckdb"
    f.write_bytes(b"duck")

    WarehouseStore(URL, "sb_secret_x").upload(f)

    assert bucket.called and put.called
    req = put.calls.last.request
    assert req.headers["apikey"] == "sb_secret_x"
    assert "authorization" not in req.headers  # new-style keys go only in apikey
    assert req.headers["x-upsert"] == "true"
    assert req.content == b"duck"


@respx.mock
def test_download_restores_file(tmp_path):
    respx.post(f"{URL}/storage/v1/bucket").mock(return_value=httpx.Response(200))
    respx.get(OBJ).mock(return_value=httpx.Response(200, content=b"saved"))
    f = tmp_path / "sub" / "u1.duckdb"

    assert WarehouseStore(URL, "eyJlegacy").download(f) is True
    assert f.read_bytes() == b"saved"


@respx.mock
def test_download_missing_returns_false(tmp_path):
    respx.post(f"{URL}/storage/v1/bucket").mock(return_value=httpx.Response(200))
    respx.get(OBJ).mock(return_value=httpx.Response(400, json={"error": "not_found"}))
    f = tmp_path / "u1.duckdb"

    assert WarehouseStore(URL, "sb_secret_x").download(f) is False
    assert not f.exists()


def test_legacy_jwt_key_also_sent_as_bearer():
    store = WarehouseStore(URL, "eyJabc")
    assert store.headers["Authorization"] == "Bearer eyJabc"


def test_app_state_without_supabase_has_no_store(tmp_path):
    from munshi.api.state import AppState
    from munshi.config import Settings

    settings = Settings(database_url=f"sqlite:///{tmp_path}/a.db", data_dir=str(tmp_path))
    state = AppState(settings)
    assert state.store is None
    assert state.user_db_path("u1") == tmp_path / "u1.duckdb"
    state.warehouse_changed("u1")  # no store: just invalidates, never raises
