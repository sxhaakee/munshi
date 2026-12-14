"""Authentication and current-user endpoints."""

from __future__ import annotations

import bcrypt
import sqlalchemy as sa
from fastapi import APIRouter, HTTPException, status
from sqlalchemy.exc import IntegrityError

from munshi.api.deps import (
    CurrentUser,
    DbSession,
    StateDep,
    create_access_token,
    current_month,
)
from munshi.api.schemas import LoginRequest, MeResponse, SignupRequest, TokenResponse, UsageSummary
from munshi.models import Dataset, Usage, User
from munshi.plans import get_plan

router = APIRouter(tags=["auth"])


@router.post("/auth/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(
    req: SignupRequest,
    db: DbSession,
    state: StateDep,
) -> TokenResponse:
    """Register a new user account and return a Bearer JWT."""
    existing = db.execute(sa.select(User).where(User.email == req.email)).scalar_one_or_none()
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    password_hash = bcrypt.hashpw(req.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    user = User(email=req.email, name=req.name, password_hash=password_hash, plan="free")
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered") from exc
    db.refresh(user)
    return TokenResponse(access_token=create_access_token(user.id, state.settings))


@router.post("/auth/login", response_model=TokenResponse)
def login(
    req: LoginRequest,
    db: DbSession,
    state: StateDep,
) -> TokenResponse:
    """Verify user credentials and issue a Bearer JWT."""
    user = db.execute(sa.select(User).where(User.email == req.email)).scalar_one_or_none()
    if user is None or not bcrypt.checkpw(
        req.password.encode("utf-8"), user.password_hash.encode("utf-8")
    ):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return TokenResponse(access_token=create_access_token(user.id, state.settings))


@router.get("/me", response_model=MeResponse)
def me(
    current_user: CurrentUser,
    db: DbSession,
) -> MeResponse:
    """Return the authenticated user's profile and current-month plan usage."""
    month = current_month()
    usage_row = db.execute(
        sa.select(Usage).where(Usage.user_id == current_user.id, Usage.month == month)
    ).scalar_one_or_none()
    datasets_used = int(
        db.execute(
            sa.select(sa.func.count())
            .select_from(Dataset)
            .where(Dataset.user_id == current_user.id, Dataset.is_demo.is_(False))
        ).scalar_one()
    )
    plan = get_plan(current_user.plan)
    return MeResponse(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        plan=current_user.plan,
        usage=UsageSummary(
            questions_used=usage_row.questions if usage_row is not None else 0,
            questions_limit=plan.questions_per_month,
            datasets_used=datasets_used,
            datasets_limit=plan.max_datasets,
        ),
    )
