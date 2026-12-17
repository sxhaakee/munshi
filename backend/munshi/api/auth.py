"""Authentication and current-user endpoints."""

from __future__ import annotations

import datetime
import hashlib
import secrets

import bcrypt
import sqlalchemy as sa
from fastapi import APIRouter, BackgroundTasks, HTTPException, status
from sqlalchemy.exc import IntegrityError

from munshi.api.deps import (
    CurrentUser,
    DbSession,
    StateDep,
    create_access_token,
    current_month,
)
from munshi.api.schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    MeResponse,
    ResetPasswordRequest,
    SignupRequest,
    TokenResponse,
    UsageSummary,
)
from munshi.mailer import reset_email, send_email
from munshi.models import Dataset, PasswordReset, Usage, User
from munshi.plans import get_plan

router = APIRouter(tags=["auth"])

RESET_TTL = datetime.timedelta(minutes=30)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _aware(ts: datetime.datetime) -> datetime.datetime:
    # SQLite returns naive datetimes; Postgres returns aware ones.
    return ts if ts.tzinfo else ts.replace(tzinfo=datetime.UTC)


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
    if not state.check_rate_limit(f"login:{req.email}"):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many sign-in attempts. Wait a minute and try again.",
        )
    user = db.execute(sa.select(User).where(User.email == req.email)).scalar_one_or_none()
    if user is None or not bcrypt.checkpw(
        req.password.encode("utf-8"), user.password_hash.encode("utf-8")
    ):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return TokenResponse(access_token=create_access_token(user.id, state.settings))


@router.post("/auth/forgot", status_code=status.HTTP_202_ACCEPTED)
def forgot_password(
    req: ForgotPasswordRequest,
    db: DbSession,
    state: StateDep,
    background: BackgroundTasks,
) -> dict[str, str]:
    """Email a single-use reset link. Answers the same whether or not the account exists."""
    generic = {"detail": "If that email has a Munshi account, a reset link is on its way."}
    if not state.check_rate_limit(f"forgot:{req.email}"):
        return generic
    user = db.execute(sa.select(User).where(User.email == req.email)).scalar_one_or_none()
    if user is None:
        return generic
    token = secrets.token_urlsafe(32)
    db.add(
        PasswordReset(
            user_id=user.id,
            token_hash=_hash_token(token),
            expires_at=datetime.datetime.now(datetime.UTC) + RESET_TTL,
        )
    )
    db.commit()
    link = f"{state.settings.app_url.rstrip('/')}/reset-password?token={token}"
    subject, text, html = reset_email(user.name.split(" ")[0] or "ji", link)
    background.add_task(send_email, state.settings, user.email, subject, text, html)
    return generic


@router.post("/auth/reset", response_model=TokenResponse)
def reset_password(
    req: ResetPasswordRequest,
    db: DbSession,
    state: StateDep,
) -> TokenResponse:
    """Set a new password with a valid reset token and sign the user in."""
    now = datetime.datetime.now(datetime.UTC)
    row = db.execute(
        sa.select(PasswordReset).where(PasswordReset.token_hash == _hash_token(req.token))
    ).scalar_one_or_none()
    if row is None or row.used_at is not None or _aware(row.expires_at) < now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This reset link has expired or was already used. Ask for a new one.",
        )
    user = db.get(User, row.user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account not found")
    user.password_hash = bcrypt.hashpw(req.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    # burn this token and any other open ones for the same account
    db.execute(
        sa.update(PasswordReset)
        .where(PasswordReset.user_id == user.id, PasswordReset.used_at.is_(None))
        .values(used_at=now)
    )
    db.commit()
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
