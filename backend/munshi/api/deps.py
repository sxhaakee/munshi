"""FastAPI dependencies for database sessions, JWT authentication, and app state."""

from __future__ import annotations

import datetime
from collections.abc import Iterator
from typing import Annotated

import jwt
import sqlalchemy as sa
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from munshi.api.state import AppState
from munshi.config import Settings
from munshi.models import PasswordReset, User

_bearer_scheme = HTTPBearer(auto_error=False)


def current_month() -> str:
    """Return the current UTC month formatted as YYYY-MM."""
    return datetime.datetime.now(datetime.UTC).strftime("%Y-%m")


def get_state(request: Request) -> AppState:
    """Retrieve the AppState instance attached to the FastAPI application."""
    return request.app.state.container


StateDep = Annotated[AppState, Depends(get_state)]


def get_db(state: StateDep) -> Iterator[Session]:
    """Yield a SQLAlchemy session and close it when the request finishes."""
    session = state.session_factory()
    try:
        yield session
    finally:
        session.close()


DbSession = Annotated[Session, Depends(get_db)]


def create_access_token(user_id: str, settings: Settings) -> str:
    """Sign a HS256 JWT bearing the user's subject claim."""
    now = datetime.datetime.now(datetime.UTC)
    exp = now + datetime.timedelta(minutes=settings.jwt_expire_minutes)
    payload = {"sub": user_id, "iat": now, "exp": exp}
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer_scheme)],
    db: DbSession,
    state: StateDep,
) -> User:
    """Authenticate a Bearer JWT and return the corresponding User, or raise 401."""
    unauth = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None or credentials.scheme.lower() != "bearer" or not credentials.credentials:
        raise unauth
    try:
        payload = jwt.decode(
            credentials.credentials,
            state.settings.jwt_secret,
            algorithms=["HS256"],
        )
    except jwt.InvalidTokenError as exc:
        raise unauth from exc

    user_id = payload.get("sub")
    if not isinstance(user_id, str) or not user_id:
        raise unauth
    user = db.get(User, user_id)
    if user is None:
        raise unauth
    # a password reset signs out every session issued before it
    reset_at = db.execute(
        sa.select(sa.func.max(PasswordReset.used_at)).where(PasswordReset.user_id == user.id)
    ).scalar_one_or_none()
    if reset_at is not None:
        reset_ts = (reset_at if reset_at.tzinfo else reset_at.replace(tzinfo=datetime.UTC)).timestamp()
        if float(payload.get("iat", 0)) < int(reset_ts):
            raise unauth
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
