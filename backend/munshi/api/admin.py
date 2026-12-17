"""Owner-only usage dashboard: signups, active users, questions, grounding. No customer data rows.

Open to the emails in MUNSHI_ADMIN_EMAILS only (everyone else gets 404, so the route stays invisible).
Days are counted in IST.
"""

from __future__ import annotations

import datetime
from collections import Counter

import sqlalchemy as sa
from fastapi import APIRouter, HTTPException, status

from munshi.api.deps import CurrentUser, DbSession, StateDep
from munshi.models import Dataset, Feedback, Message, Thread, TraceStep, User

router = APIRouter(prefix="/admin", tags=["admin"])

IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))


def _aware(ts: datetime.datetime) -> datetime.datetime:
    return ts if ts.tzinfo else ts.replace(tzinfo=datetime.UTC)


def _ist_day(ts: datetime.datetime) -> str:
    return _aware(ts).astimezone(IST).date().isoformat()


@router.get("/stats")
def stats(current_user: CurrentUser, db: DbSession, state: StateDep) -> dict:
    admins = {e.strip().lower() for e in state.settings.admin_emails}
    if current_user.email.lower() not in admins:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not Found")

    now = datetime.datetime.now(datetime.UTC)
    today = now.astimezone(IST).date()
    since_30 = now - datetime.timedelta(days=30)
    since_7 = now - datetime.timedelta(days=7)

    users = db.execute(sa.select(User.id, User.name, User.email, User.plan, User.created_at)).all()
    msgs = db.execute(
        sa.select(Message.id, Message.created_at, Message.sql, Thread.user_id)
        .join(Thread, Thread.id == Message.thread_id)
        .where(Message.created_at >= since_30)
    ).all()
    questions_total = db.execute(sa.select(sa.func.count()).select_from(Message)).scalar_one()
    uploads = db.execute(
        sa.select(sa.func.count()).select_from(Dataset).where(Dataset.is_demo.is_(False))
    ).scalar_one()
    demo_users = db.execute(
        sa.select(sa.func.count(sa.distinct(Dataset.user_id))).where(Dataset.is_demo.is_(True))
    ).scalar_one()
    verify = db.execute(
        sa.select(TraceStep.detail)
        .join(Message, Message.id == TraceStep.message_id)
        .where(TraceStep.node == "verify", Message.created_at >= since_30)
    ).scalars().all()

    ratings = db.execute(
        sa.select(Feedback.rating, sa.func.count()).where(Feedback.created_at >= since_30).group_by(Feedback.rating)
    ).all()
    disliked = db.execute(
        sa.select(Feedback.question).where(Feedback.rating == -1).order_by(Feedback.created_at.desc()).limit(10)
    ).scalars().all()

    days = [(today - datetime.timedelta(days=i)).isoformat() for i in range(13, -1, -1)]
    signups_by_day = Counter(_ist_day(u.created_at) for u in users)
    questions_by_day = Counter(_ist_day(m.created_at) for m in msgs)
    asked_by_user = Counter(m.user_id for m in msgs)
    grounding = Counter(str((d or {}).get("status", "unknown")) for d in verify)

    def since(ts: datetime.datetime, cutoff: datetime.datetime) -> bool:
        return _aware(ts) >= cutoff

    recent = sorted(users, key=lambda u: _aware(u.created_at), reverse=True)[:15]
    return {
        "users": {
            "total": len(users),
            "today": signups_by_day.get(today.isoformat(), 0),
            "last_7_days": sum(1 for u in users if since(u.created_at, since_7)),
            "last_30_days": sum(1 for u in users if since(u.created_at, since_30)),
            "paid": sum(1 for u in users if u.plan != "free"),
        },
        "activity": {
            "active_users_7_days": len({m.user_id for m in msgs if since(m.created_at, since_7)}),
            "questions_today": questions_by_day.get(today.isoformat(), 0),
            "questions_7_days": sum(1 for m in msgs if since(m.created_at, since_7)),
            "questions_total": questions_total,
            "answered_with_data_30_days": sum(1 for m in msgs if m.sql),
            "users_who_loaded_demo": demo_users,
            "datasets_uploaded": uploads,
        },
        "grounding_30_days": dict(grounding),
        "feedback_30_days": {"up": sum(c for r, c in ratings if r == 1), "down": sum(c for r, c in ratings if r == -1)},
        # only the question text of answers people disliked, to find what to fix
        "disliked_questions": list(disliked),
        "daily": [{"day": d, "signups": signups_by_day.get(d, 0), "questions": questions_by_day.get(d, 0)} for d in days],
        "recent_signups": [
            {
                "name": u.name,
                "email": u.email,
                "plan": u.plan,
                "joined": _aware(u.created_at).astimezone(IST).isoformat(timespec="minutes"),
                "questions_30_days": asked_by_user.get(u.id, 0),
            }
            for u in recent
        ],
    }
