"""Thumbs up/down on answers (no data rows are stored, only the question and answer text)."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from munshi.api.deps import CurrentUser, DbSession, StateDep
from munshi.api.schemas import FeedbackRequest
from munshi.models import Feedback

router = APIRouter(tags=["feedback"])


@router.post("/feedback", status_code=status.HTTP_204_NO_CONTENT)
def give_feedback(req: FeedbackRequest, current_user: CurrentUser, db: DbSession, state: StateDep) -> None:
    """Record a rating for one answer."""
    if not state.check_rate_limit(f"feedback:{current_user.id}"):
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail="Too many requests")
    db.add(
        Feedback(
            user_id=current_user.id,
            thread_id=req.thread_id,
            question=req.question,
            answer=req.answer,
            rating=req.rating,
            comment=req.comment,
        )
    )
    db.commit()
