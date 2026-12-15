"""Photo-to-table and voice-to-text endpoints (both free via Groq; nothing is stored here)."""

from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile, status
from fastapi.concurrency import run_in_threadpool

from munshi.api.deps import CurrentUser, StateDep
from munshi.vision import ALLOWED_TYPES, MAX_IMAGE_BYTES, VisionError, extract_table, transcribe_audio

router = APIRouter(prefix="/media", tags=["media"])

MAX_AUDIO_BYTES = 10 * 1024 * 1024


def _limit(state: StateDep, user_id: str) -> None:
    if not state.check_rate_limit(f"media:{user_id}"):
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many requests; try again shortly")


@router.post("/extract-table")
async def extract_table_from_photo(
    current_user: CurrentUser,
    state: StateDep,
    file: UploadFile = File(...),  # noqa: B008 - FastAPI dependency declaration
) -> dict:
    """Read a table from a photo of a bill or register page and return it for review (not saved)."""
    _limit(state, current_user.id)
    mime = (file.content_type or "").lower()
    if mime not in ALLOWED_TYPES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please upload a JPG, PNG or WebP photo.")
    data = await file.read(MAX_IMAGE_BYTES + 1)
    try:
        result = await run_in_threadpool(extract_table, state.settings, data, mime)
    except VisionError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail=str(exc)) from exc
    return result.to_dict()


@router.post("/transcribe")
async def transcribe(
    current_user: CurrentUser,
    state: StateDep,
    file: UploadFile = File(...),  # noqa: B008
) -> dict[str, str]:
    """Turn a short voice question into text. The user sees and can edit it before sending."""
    _limit(state, current_user.id)
    data = await file.read(MAX_AUDIO_BYTES + 1)
    if not data or len(data) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Recording is empty or too long.")
    mime = (file.content_type or "audio/webm").split(";")[0]
    try:
        text = await run_in_threadpool(transcribe_audio, state.settings, data, file.filename or "voice.webm", mime)
    except VisionError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Couldn't hear that. Please try again.") from exc
    return {"text": text}
