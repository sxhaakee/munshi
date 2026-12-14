"""Billing plans, Razorpay subscription creation, and webhook handling."""

from __future__ import annotations

import hashlib
import hmac
import json
from typing import Any

import httpx
import sqlalchemy as sa
from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy.exc import IntegrityError

from munshi.api.deps import CurrentUser, DbSession, StateDep
from munshi.api.schemas import SubscribeRequest, SubscribeResponse
from munshi.api.state import AppState
from munshi.models import User, WebhookEvent
from munshi.plans import list_plans

router = APIRouter(prefix="/billing", tags=["billing"])

_ACTIVATE_EVENTS = {"subscription.activated", "subscription.charged", "subscription.resumed"}
_CANCEL_EVENTS = {
    "subscription.cancelled",
    "subscription.halted",
    "subscription.completed",
    "subscription.paused",
}


@router.get("/plans")
def get_plans() -> list[dict[str, Any]]:
    """Return available Munshi subscription plans."""
    return list_plans()


@router.post("/subscribe", response_model=SubscribeResponse)
async def subscribe(
    req: SubscribeRequest,
    current_user: CurrentUser,
    db: DbSession,
    state: StateDep,
) -> SubscribeResponse:
    """Create a Razorpay subscription for the requested paid plan."""
    plan_ids = {
        "pro": state.settings.razorpay_plan_pro,
        "business": state.settings.razorpay_plan_business,
    }
    plan_id = plan_ids[req.plan]
    if not plan_id:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Billing plan not configured")

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                "https://api.razorpay.com/v1/subscriptions",
                auth=(state.settings.razorpay_key_id, state.settings.razorpay_key_secret),
                json={
                    "plan_id": plan_id,
                    "total_count": 12,
                    "customer_notify": 1,
                    "notes": {"user_id": str(current_user.id)},
                },
            )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Razorpay request failed") from exc

    if resp.status_code >= 400:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Razorpay rejected request")

    data = resp.json()
    sub_id = data.get("id")
    if not sub_id:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Invalid Razorpay response")

    current_user.razorpay_subscription_id = str(sub_id)
    db.commit()

    return SubscribeResponse(
        subscription_id=str(sub_id),
        key_id=state.settings.razorpay_key_id,
        short_url=data.get("short_url"),
    )


def _plan_from_razorpay_id(plan_id: str | None, state: AppState) -> str | None:
    if not plan_id:
        return None
    if plan_id == state.settings.razorpay_plan_pro:
        return "pro"
    if plan_id == state.settings.razorpay_plan_business:
        return "business"
    return None


@router.post("/webhook")
async def razorpay_webhook(
    request: Request,
    db: DbSession,
    state: StateDep,
) -> dict[str, str]:
    """Verify Razorpay HMAC-SHA256 webhooks, deduplicate by event ID, and update user plan."""
    if not state.settings.razorpay_webhook_secret:
        # An empty secret would let anyone forge a valid signature: refuse instead.
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Webhooks not configured")
    raw_body = await request.body()
    sig = request.headers.get("X-Razorpay-Signature", "")
    expected = hmac.new(
        state.settings.razorpay_webhook_secret.encode("utf-8"),
        raw_body,
        hashlib.sha256,
    ).hexdigest()
    if not sig or not hmac.compare_digest(sig, expected):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid webhook signature")

    try:
        payload = json.loads(raw_body)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid JSON payload") from exc

    event_type = str(payload.get("event") or "")
    event_id = request.headers.get("X-Razorpay-Event-Id")
    if event_id:
        seen = db.execute(
            sa.select(WebhookEvent).where(WebhookEvent.event_id == event_id)
        ).scalar_one_or_none()
        if seen is not None:
            return {"status": "ok"}
        db.add(WebhookEvent(event_id=event_id, event_type=event_type))

    entity = payload.get("payload", {}).get("subscription", {}).get("entity", {})
    if isinstance(entity, dict):
        notes = entity.get("notes") or {}
        user_id = notes.get("user_id") if isinstance(notes, dict) else None
        sub_id = entity.get("id")
        plan_id = entity.get("plan_id")

        user: User | None = None
        if isinstance(user_id, str) and user_id:
            user = db.get(User, user_id)
        if user is None and isinstance(sub_id, str) and sub_id:
            user = db.execute(
                sa.select(User).where(User.razorpay_subscription_id == sub_id)
            ).scalar_one_or_none()

        if user is not None:
            if event_type in _ACTIVATE_EVENTS:
                mapped_plan = _plan_from_razorpay_id(plan_id, state)
                if mapped_plan is not None:
                    user.plan = mapped_plan
                if isinstance(sub_id, str) and sub_id:
                    user.razorpay_subscription_id = sub_id
            elif event_type in _CANCEL_EVENTS:
                user.plan = "free"

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
    return {"status": "ok"}
