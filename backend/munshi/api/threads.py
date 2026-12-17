"""Conversation threads, message history, trace inspection, and ask/SSE endpoints."""

from __future__ import annotations

import asyncio
import json
import time
from typing import Any

import sqlalchemy as sa
import structlog
from fastapi import APIRouter, HTTPException, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.orm import Session, sessionmaker
from sse_starlette.sse import EventSourceResponse

from munshi.api.deps import CurrentUser, DbSession, StateDep, current_month
from munshi.api.schemas import AskRequest, ThreadCreateRequest, ThreadResponse
from munshi.api.state import AppState
from munshi.models import Message, Thread, TraceStep, Usage, User
from munshi.plans import get_plan

logger = structlog.get_logger(__name__)

router = APIRouter(prefix="/threads", tags=["threads"])


def _get_owned_thread(db: Session, thread_id: str, user_id: str) -> Thread:
    thread = db.execute(
        sa.select(Thread).where(Thread.id == thread_id, Thread.user_id == user_id)
    ).scalar_one_or_none()
    if thread is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Thread not found")
    return thread


def _check_ask_guards(db: Session, state: AppState, user: User) -> str:
    if not state.check_rate_limit(user.id):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded; please try again shortly",
        )
    month = current_month()
    usage = db.execute(
        sa.select(Usage).where(Usage.user_id == user.id, Usage.month == month)
    ).scalar_one_or_none()
    plan = get_plan(user.plan)
    if (usage.questions if usage is not None else 0) >= plan.questions_per_month:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Monthly question quota exceeded. Please upgrade your plan.",
        )
    return month


def _persist_ask_turn(
    session_factory: sessionmaker[Session],
    user_id: str,
    thread_id: str,
    month: str,
    question: str,
    result_dict: dict[str, Any],
) -> None:
    session = session_factory()
    try:
        msg = Message(
            thread_id=thread_id,
            question=question,
            answer=str(result_dict.get("answer", "")),
            sql=result_dict.get("sql"),
            chart=result_dict.get("chart"),
            error=result_dict.get("error"),
        )
        session.add(msg)
        session.flush()

        for idx, step in enumerate(result_dict.get("steps") or []):
            session.add(
                TraceStep(
                    message_id=msg.id,
                    step_index=idx,
                    node=str(step["node"]),
                    ms=float(step["ms"]),
                    detail=dict(step.get("detail") or {}),
                )
            )

        # Only questions that ran a query count towards the monthly quota; greetings and
        # off-topic messages the agent turned away are free.
        if result_dict.get("sql"):
            usage = session.execute(
                sa.select(Usage).where(Usage.user_id == user_id, Usage.month == month)
            ).scalar_one_or_none()
            if usage is None:
                session.add(Usage(user_id=user_id, month=month, questions=1))
            else:
                usage.questions += 1

        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


@router.post("", response_model=ThreadResponse, status_code=status.HTTP_201_CREATED)
def create_thread(
    req: ThreadCreateRequest,
    current_user: CurrentUser,
    db: DbSession,
) -> ThreadResponse:
    """Create a new conversation thread for the authenticated user."""
    thread = Thread(user_id=current_user.id, title=req.title)
    db.add(thread)
    db.commit()
    db.refresh(thread)
    return ThreadResponse(id=thread.id, title=thread.title, created_at=thread.created_at.isoformat())


@router.get("", response_model=list[ThreadResponse])
def list_threads(
    current_user: CurrentUser,
    db: DbSession,
) -> list[ThreadResponse]:
    """List the authenticated user's conversation threads."""
    rows = (
        db.execute(
            sa.select(Thread)
            .where(Thread.user_id == current_user.id)
            .order_by(Thread.created_at.desc(), Thread.id.desc())
        )
        .scalars()
        .all()
    )
    return [ThreadResponse(id=t.id, title=t.title, created_at=t.created_at.isoformat()) for t in rows]


@router.get("/{thread_id}/messages")
def get_thread_messages(
    thread_id: str,
    current_user: CurrentUser,
    db: DbSession,
) -> list[dict[str, Any]]:
    """Return all messages in a thread owned by the authenticated user."""
    _get_owned_thread(db, thread_id, current_user.id)
    rows = (
        db.execute(
            sa.select(Message)
            .where(Message.thread_id == thread_id)
            .order_by(Message.created_at.asc(), Message.id.asc())
        )
        .scalars()
        .all()
    )
    return [
        {
            "id": m.id,
            "thread_id": m.thread_id,
            "question": m.question,
            "answer": m.answer,
            "sql": m.sql,
            "chart": m.chart,
            "error": m.error,
            "created_at": m.created_at.isoformat(),
        }
        for m in rows
    ]


@router.get("/{thread_id}/traces")
def get_thread_traces(
    thread_id: str,
    current_user: CurrentUser,
    db: DbSession,
) -> list[dict[str, Any]]:
    """Return the trace steps for the latest message in the given thread."""
    _get_owned_thread(db, thread_id, current_user.id)
    latest = db.execute(
        sa.select(Message)
        .where(Message.thread_id == thread_id)
        .order_by(Message.created_at.desc(), Message.id.desc())
        .limit(1)
    ).scalar_one_or_none()
    if latest is None:
        return []
    steps = (
        db.execute(
            sa.select(TraceStep)
            .where(TraceStep.message_id == latest.id)
            .order_by(TraceStep.step_index.asc(), TraceStep.id.asc())
        )
        .scalars()
        .all()
    )
    return [{"node": s.node, "ms": s.ms, "detail": s.detail} for s in steps]


@router.post("/{thread_id}/ask")
async def ask_thread(
    thread_id: str,
    req: AskRequest,
    current_user: CurrentUser,
    db: DbSession,
    state: StateDep,
) -> dict[str, Any]:
    """Run the analytical agent synchronously in a threadpool and persist the turn."""
    _get_owned_thread(db, thread_id, current_user.id)
    month = _check_ask_guards(db, state, current_user)

    def _run_agent() -> tuple[dict[str, Any], float]:
        t0 = time.perf_counter()
        agent = state.get_agent(current_user.id)
        result = agent.ask(req.question, thread_id=thread_id, language=req.language)
        return result.to_dict(), time.perf_counter() - t0

    result_dict, elapsed = await run_in_threadpool(_run_agent)
    state.agent_latency_seconds.observe(elapsed)
    state.questions_total.inc()

    await run_in_threadpool(
        _persist_ask_turn,
        state.session_factory,
        current_user.id,
        thread_id,
        month,
        req.question,
        result_dict,
    )
    return result_dict


@router.post("/{thread_id}/ask/stream")
async def ask_thread_stream(
    thread_id: str,
    req: AskRequest,
    current_user: CurrentUser,
    db: DbSession,
    state: StateDep,
) -> EventSourceResponse:
    """Stream agent trace steps and final result over Server-Sent Events."""
    _get_owned_thread(db, thread_id, current_user.id)
    month = _check_ask_guards(db, state, current_user)

    user_id = current_user.id
    loop = asyncio.get_running_loop()
    queue: asyncio.Queue[tuple[str, Any]] = asyncio.Queue()

    def _worker() -> None:
        try:
            t0 = time.perf_counter()
            agent = state.get_agent(user_id)
            for item in agent.stream(req.question, thread_id=thread_id, language=req.language):
                loop.call_soon_threadsafe(queue.put_nowait, ("item", item))
            elapsed = time.perf_counter() - t0
            loop.call_soon_threadsafe(queue.put_nowait, ("done", elapsed))
        except Exception as exc:  # noqa: BLE001
            loop.call_soon_threadsafe(queue.put_nowait, ("error", exc))

    worker_future = loop.run_in_executor(None, _worker)

    async def _event_generator():
        final_result: dict[str, Any] | None = None
        try:
            while True:
                kind, payload = await queue.get()
                if kind == "item":
                    if payload.get("type") == "step":
                        step_data = {
                            "node": payload["node"],
                            "ms": payload["ms"],
                            "detail": payload.get("detail") or {},
                        }
                        yield {"event": "step", "data": json.dumps(step_data)}
                    elif payload.get("type") == "final":
                        final_result = payload["result"]
                elif kind == "done":
                    state.agent_latency_seconds.observe(float(payload))
                    state.questions_total.inc()
                    if final_result is not None:
                        await run_in_threadpool(
                            _persist_ask_turn,
                            state.session_factory,
                            user_id,
                            thread_id,
                            month,
                            req.question,
                            final_result,
                        )
                        yield {"event": "final", "data": json.dumps(final_result)}
                    break
                elif kind == "error":
                    logger.error("agent_stream_failed", error=str(payload))
                    raise payload
        finally:
            await worker_future

    return EventSourceResponse(_event_generator())
