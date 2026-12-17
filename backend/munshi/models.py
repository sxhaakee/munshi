"""SQLAlchemy 2.0 ORM models for the Munshi SaaS API."""

from __future__ import annotations

import datetime
import uuid
from typing import Any

import sqlalchemy as sa
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


def _utcnow() -> datetime.datetime:
    return datetime.datetime.now(datetime.UTC)


def _uuid() -> str:
    return str(uuid.uuid4())


class Base(DeclarativeBase):
    """Base declarative class for all ORM models."""


class User(Base):
    """Registered Munshi account."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=_uuid)
    email: Mapped[str] = mapped_column(sa.String(320), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(sa.String(200), nullable=False)
    password_hash: Mapped[str] = mapped_column(sa.String(200), nullable=False)
    plan: Mapped[str] = mapped_column(sa.String(32), default="free", nullable=False)
    razorpay_subscription_id: Mapped[str | None] = mapped_column(sa.String(128), nullable=True)
    created_at: Mapped[datetime.datetime] = mapped_column(
        sa.DateTime(timezone=True), default=_utcnow, nullable=False
    )


class Dataset(Base):
    """Metadata for a user-uploaded or demo DuckDB table (no sample values stored)."""

    __tablename__ = "datasets"
    __table_args__ = (sa.UniqueConstraint("user_id", "name", name="uq_datasets_user_name"),)

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(
        sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(sa.String(128), nullable=False)
    row_count: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    columns: Mapped[list[dict[str, Any]]] = mapped_column(sa.JSON, nullable=False)
    is_demo: Mapped[bool] = mapped_column(sa.Boolean, default=False, nullable=False)
    created_at: Mapped[datetime.datetime] = mapped_column(
        sa.DateTime(timezone=True), default=_utcnow, nullable=False
    )


class Thread(Base):
    """Conversation thread belonging to a user."""

    __tablename__ = "threads"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(
        sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    title: Mapped[str] = mapped_column(sa.String(200), nullable=False)
    created_at: Mapped[datetime.datetime] = mapped_column(
        sa.DateTime(timezone=True), default=_utcnow, nullable=False
    )


class Message(Base):
    """Single Q&A turn persisted within a thread."""

    __tablename__ = "messages"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=_uuid)
    thread_id: Mapped[str] = mapped_column(
        sa.String(36), sa.ForeignKey("threads.id", ondelete="CASCADE"), index=True, nullable=False
    )
    question: Mapped[str] = mapped_column(sa.Text, nullable=False)
    answer: Mapped[str] = mapped_column(sa.Text, nullable=False)
    sql: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    chart: Mapped[dict[str, Any] | None] = mapped_column(sa.JSON, nullable=True)
    error: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    created_at: Mapped[datetime.datetime] = mapped_column(
        sa.DateTime(timezone=True), default=_utcnow, nullable=False
    )


class TraceStep(Base):
    """Execution trace step emitted by an agent node for a message."""

    __tablename__ = "trace_steps"

    id: Mapped[int] = mapped_column(sa.Integer, primary_key=True, autoincrement=True)
    message_id: Mapped[str] = mapped_column(
        sa.String(36), sa.ForeignKey("messages.id", ondelete="CASCADE"), index=True, nullable=False
    )
    step_index: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    node: Mapped[str] = mapped_column(sa.String(64), nullable=False)
    ms: Mapped[float] = mapped_column(sa.Float, nullable=False)
    detail: Mapped[dict[str, Any]] = mapped_column(sa.JSON, nullable=False)


class Usage(Base):
    """Monthly question counter per user."""

    __tablename__ = "usage"
    __table_args__ = (sa.UniqueConstraint("user_id", "month", name="uq_usage_user_month"),)

    id: Mapped[int] = mapped_column(sa.Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[str] = mapped_column(
        sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    month: Mapped[str] = mapped_column(sa.String(7), nullable=False)
    questions: Mapped[int] = mapped_column(sa.Integer, default=0, nullable=False)


class WebhookEvent(Base):
    """Processed Razorpay webhook event IDs for idempotency."""

    __tablename__ = "webhook_events"

    id: Mapped[int] = mapped_column(sa.Integer, primary_key=True, autoincrement=True)
    event_id: Mapped[str] = mapped_column(sa.String(128), unique=True, nullable=False)
    event_type: Mapped[str] = mapped_column(sa.String(128), default="", nullable=False)
    created_at: Mapped[datetime.datetime] = mapped_column(
        sa.DateTime(timezone=True), default=_utcnow, nullable=False
    )


class PasswordReset(Base):
    """Single-use password reset token; only its SHA-256 hash is stored."""

    __tablename__ = "password_resets"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(sa.ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    token_hash: Mapped[str] = mapped_column(sa.String(64), unique=True, index=True, nullable=False)
    expires_at: Mapped[datetime.datetime] = mapped_column(sa.DateTime(timezone=True), nullable=False)
    used_at: Mapped[datetime.datetime | None] = mapped_column(sa.DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime.datetime] = mapped_column(
        sa.DateTime(timezone=True), default=_utcnow, nullable=False
    )


class Feedback(Base):
    """Thumbs up/down on an answer, to find questions Munshi gets wrong."""

    __tablename__ = "feedback"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True, default=_uuid)
    user_id: Mapped[str] = mapped_column(sa.ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    thread_id: Mapped[str | None] = mapped_column(sa.String(36), nullable=True)
    question: Mapped[str] = mapped_column(sa.Text, nullable=False)
    answer: Mapped[str] = mapped_column(sa.Text, default="", nullable=False)
    rating: Mapped[int] = mapped_column(sa.SmallInteger, nullable=False)
    comment: Mapped[str | None] = mapped_column(sa.Text, nullable=True)
    created_at: Mapped[datetime.datetime] = mapped_column(
        sa.DateTime(timezone=True), default=_utcnow, nullable=False
    )
