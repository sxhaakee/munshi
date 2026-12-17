"""Pydantic request and response schemas for the Munshi SaaS API."""

from __future__ import annotations

import re
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class SignupRequest(BaseModel):
    """Account registration payload."""

    email: str
    password: str = Field(min_length=8, max_length=128)
    name: str = Field(min_length=1, max_length=200)

    @field_validator("email")
    @classmethod
    def _validate_email(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not _EMAIL_RE.match(cleaned):
            raise ValueError("Invalid email address")
        return cleaned

    @field_validator("name")
    @classmethod
    def _validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Name cannot be blank")
        return cleaned


class LoginRequest(BaseModel):
    """Account login payload."""

    email: str
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def _normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class ForgotPasswordRequest(BaseModel):
    """Ask for a password reset link by email."""

    email: str = Field(min_length=3, max_length=320)

    @field_validator("email")
    @classmethod
    def _normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class ResetPasswordRequest(BaseModel):
    """Set a new password with the token from the reset email."""

    token: str = Field(min_length=20, max_length=200)
    password: str = Field(min_length=8, max_length=128)


class GoogleSheetRequest(BaseModel):
    """A Google Sheets link shared as "Anyone with the link"."""

    url: str = Field(min_length=20, max_length=500)


class FeedbackRequest(BaseModel):
    """Thumbs up/down on an answer."""

    thread_id: str | None = Field(default=None, max_length=36)
    question: str = Field(min_length=1, max_length=4000)
    answer: str = Field(default="", max_length=2000)
    rating: Literal[1, -1]
    comment: str | None = Field(default=None, max_length=1000)


class TokenResponse(BaseModel):
    """Bearer access token response."""

    access_token: str
    token_type: str = "bearer"


class UsageSummary(BaseModel):
    """Current-month question and dataset quota usage."""

    questions_used: int
    questions_limit: int
    datasets_used: int
    datasets_limit: int


class MeResponse(BaseModel):
    """Authenticated user profile and plan usage."""

    id: str
    email: str
    name: str
    plan: str
    usage: UsageSummary


class DatasetResponse(BaseModel):
    """Dataset metadata returned by dataset endpoints (never contains samples)."""

    id: str
    name: str
    row_count: int
    columns: list[dict[str, Any]]
    is_demo: bool
    created_at: str
    first_look: dict[str, Any] | None = None  # only on upload: what was understood + starter questions


class ThreadCreateRequest(BaseModel):
    """Create-thread payload."""

    title: str = Field(default="New chat", min_length=1, max_length=200)


class ThreadResponse(BaseModel):
    """Serialized conversation thread."""

    id: str
    title: str
    created_at: str


class AskRequest(BaseModel):
    """Question submission payload."""

    question: str = Field(min_length=1, max_length=4000)
    language: str | None = Field(default=None, pattern=r"^(en|hi|kn|ta|te|ml|mr|bn|gu|pa)$")


class SubscribeRequest(BaseModel):
    """Paid plan subscription request."""

    plan: Literal["pro", "business"]


class SubscribeResponse(BaseModel):
    """Razorpay Checkout initialization details."""

    subscription_id: str
    key_id: str
    short_url: str | None = None
