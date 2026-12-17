"""Dataset upload, listing, deletion, and demo-data endpoints."""

from __future__ import annotations

import zipfile
from pathlib import Path
from typing import Annotated, Any

import duckdb
import pandas as pd
import sqlalchemy as sa
from fastapi import APIRouter, File, HTTPException, Response, UploadFile, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.orm import Session

from munshi import warehouse
from munshi.api.deps import CurrentUser, DbSession, StateDep
from munshi.api.schemas import DatasetResponse, GoogleSheetRequest
from munshi.api.state import AppState
from munshi.demo_data import make_retail_csvs
from munshi.gsheets import SheetImportError, fetch_google_sheet_csv
from munshi.models import Dataset, User
from munshi.plans import get_plan
from munshi.warehouse import TableProfile

router = APIRouter(prefix="/datasets", tags=["datasets"])

_ALLOWED_SUFFIXES = {".csv", ".xlsx"}


def _quote_ident(ident: str) -> str:
    return '"' + ident.replace('"', '""') + '"'


def _columns_without_samples(profile: TableProfile) -> list[dict[str, Any]]:
    return [{"name": c.name, "dtype": c.dtype, "pii": c.pii} for c in profile.columns]


def _serialize_dataset(ds: Dataset) -> DatasetResponse:
    return DatasetResponse(
        id=ds.id,
        name=ds.name,
        row_count=ds.row_count,
        columns=ds.columns,
        is_demo=ds.is_demo,
        created_at=ds.created_at.isoformat(),
    )


def _drop_duckdb_table(db_path: Path, table_name: str) -> None:
    if not db_path.exists():
        return
    con = duckdb.connect(str(db_path))
    try:
        con.execute(f"DROP TABLE IF EXISTS {_quote_ident(table_name)}")
    finally:
        con.close()


def _upsert_dataset(
    db: Session,
    user_id: str,
    profile: TableProfile,
    *,
    is_demo: bool,
) -> Dataset:
    existing = db.execute(
        sa.select(Dataset).where(Dataset.user_id == user_id, Dataset.name == profile.name)
    ).scalar_one_or_none()
    cols = _columns_without_samples(profile)
    if existing is None:
        ds = Dataset(
            user_id=user_id,
            name=profile.name,
            row_count=profile.row_count,
            columns=cols,
            is_demo=is_demo,
        )
        db.add(ds)
        return ds
    existing.row_count = profile.row_count
    existing.columns = cols
    existing.is_demo = is_demo
    return existing


def _ingest_demo_tables(db_path: Path) -> list[TableProfile]:
    profiles: list[TableProfile] = []
    for table_name, csv_bytes in make_retail_csvs().items():
        profiles.append(warehouse.ingest_csv(db_path, table_name, csv_bytes))
    return profiles


@router.post("/demo", response_model=list[DatasetResponse], status_code=status.HTTP_201_CREATED)
async def load_demo_datasets(
    current_user: CurrentUser,
    db: DbSession,
    state: StateDep,
) -> list[DatasetResponse]:
    """Load the synthetic retail demo tables into the user's DuckDB workspace."""
    db_path = state.user_db_path(current_user.id)
    profiles = await run_in_threadpool(_ingest_demo_tables, db_path)
    datasets = [_upsert_dataset(db, current_user.id, prof, is_demo=True) for prof in profiles]
    db.commit()
    for ds in datasets:
        db.refresh(ds)
    state.warehouse_changed(current_user.id)
    return [_serialize_dataset(ds) for ds in datasets]


MAX_UPLOAD_BYTES = 20 * 1024 * 1024  # 20 MB: protects the server's memory on free hosting


@router.post("", response_model=DatasetResponse, status_code=status.HTTP_201_CREATED)
async def upload_dataset(
    file: Annotated[UploadFile, File(...)],
    current_user: CurrentUser,
    db: DbSession,
    state: StateDep,
) -> DatasetResponse:
    """Ingest a CSV or Excel upload into the user's DuckDB workspace."""
    filename = file.filename or ""
    suffix = Path(filename).suffix.lower()
    if suffix not in _ALLOWED_SUFFIXES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type; only .csv and .xlsx are allowed",
        )
    data = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=status.HTTP_413_CONTENT_TOO_LARGE, detail="File is over 20 MB. Split it or remove extra columns.")
    return await _ingest_upload(filename, data, current_user, db, state)


@router.post("/google-sheet", response_model=DatasetResponse, status_code=status.HTTP_201_CREATED)
async def import_google_sheet(
    req: GoogleSheetRequest,
    current_user: CurrentUser,
    db: DbSession,
    state: StateDep,
) -> DatasetResponse:
    """Import a Google Sheet shared as "Anyone with the link" (read via its CSV export)."""
    if not state.check_rate_limit(f"gsheet:{current_user.id}"):
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many imports; try again shortly")
    try:
        name, data = await run_in_threadpool(fetch_google_sheet_csv, req.url, MAX_UPLOAD_BYTES)
    except SheetImportError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return await _ingest_upload(f"{name}.csv", data, current_user, db, state)


async def _ingest_upload(
    filename: str,
    data: bytes,
    current_user: User,
    db: Session,
    state: AppState,
) -> DatasetResponse:
    table_name = warehouse.sanitize_table_name(Path(filename).stem)
    plan = get_plan(current_user.plan)

    existing = db.execute(
        sa.select(Dataset).where(Dataset.user_id == current_user.id, Dataset.name == table_name)
    ).scalar_one_or_none()
    non_demo_count = int(
        db.execute(
            sa.select(sa.func.count())
            .select_from(Dataset)
            .where(Dataset.user_id == current_user.id, Dataset.is_demo.is_(False))
        ).scalar_one()
    )
    if (existing is None or existing.is_demo) and non_demo_count >= plan.max_datasets:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Dataset limit reached. Please upgrade your plan.",
        )

    db_path = state.user_db_path(current_user.id)
    try:
        profile = await run_in_threadpool(warehouse.ingest_file, db_path, table_name, filename, data)
    except (
        ValueError,
        pd.errors.ParserError,
        pd.errors.EmptyDataError,
        UnicodeDecodeError,
        zipfile.BadZipFile,
    ) as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    if profile.row_count > plan.max_rows:
        await run_in_threadpool(_drop_duckdb_table, db_path, profile.name)
        if existing is not None:
            db.delete(existing)
            db.commit()
        state.warehouse_changed(current_user.id)
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail=f"Dataset exceeds plan row limit ({plan.max_rows}). Please upgrade your plan.",
        )

    ds = _upsert_dataset(db, current_user.id, profile, is_demo=False)
    db.commit()
    db.refresh(ds)
    state.warehouse_changed(current_user.id)
    out = _serialize_dataset(ds)
    try:
        out.first_look = await run_in_threadpool(warehouse.first_look, db_path, profile)
    except Exception:  # noqa: BLE001 - a summary must never fail the upload
        out.first_look = {"facts": [f"{profile.row_count:,} rows"], "notes": profile.notes, "suggestions": []}
    return out


@router.get("", response_model=list[DatasetResponse])
def list_datasets(
    current_user: CurrentUser,
    db: DbSession,
) -> list[DatasetResponse]:
    """List all datasets registered in the user's workspace."""
    rows = (
        db.execute(
            sa.select(Dataset)
            .where(Dataset.user_id == current_user.id)
            .order_by(Dataset.created_at.asc(), Dataset.name.asc())
        )
        .scalars()
        .all()
    )
    return [_serialize_dataset(ds) for ds in rows]


@router.delete("/{name}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_dataset(
    name: str,
    current_user: CurrentUser,
    db: DbSession,
    state: StateDep,
) -> Response:
    """Drop a dataset table from DuckDB and delete its metadata record."""
    ds = db.execute(
        sa.select(Dataset).where(Dataset.user_id == current_user.id, Dataset.name == name)
    ).scalar_one_or_none()
    if ds is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")

    await run_in_threadpool(_drop_duckdb_table, state.user_db_path(current_user.id), ds.name)
    db.delete(ds)
    db.commit()
    state.warehouse_changed(current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
