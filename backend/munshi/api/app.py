"""FastAPI application factory, middleware, observability endpoints, and router wiring."""

from __future__ import annotations

import asyncio
import logging
import time
import uuid
from contextlib import asynccontextmanager, suppress
from typing import Any

import structlog
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest
from sqlalchemy import text

from munshi.api import admin, auth, billing, datasets, feedback, media, threads
from munshi.api.state import AppState
from munshi.config import Settings
from munshi.db import init_db
from munshi.keepalive import keepalive_target, run_keepalive

_logging_configured = False


def configure_logging() -> None:
    """Configure structlog for JSON-formatted structured logs."""
    global _logging_configured
    if _logging_configured:
        return
    structlog.configure(
        processors=[
            structlog.contextvars.merge_contextvars,
            structlog.stdlib.add_log_level,
            structlog.processors.TimeStamper(fmt="iso"),
            structlog.processors.StackInfoRenderer(),
            structlog.processors.format_exc_info,
            structlog.processors.JSONRenderer(),
        ],
        wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
        logger_factory=structlog.stdlib.LoggerFactory(),
        cache_logger_on_first_use=True,
    )
    _logging_configured = True


def create_app(
    settings: Settings | None = None,
    llm: Any | None = None,
    embedder: Any | None = None,
) -> FastAPI:
    """Create and configure the Munshi FastAPI application."""
    configure_logging()
    resolved_settings = settings or Settings()
    state = AppState(settings=resolved_settings, llm=llm, embedder=embedder)
    log = structlog.get_logger("munshi.api")

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        init_db(state.engine)
        keepalive_task: asyncio.Task[None] | None = None
        target = keepalive_target(resolved_settings)
        if target:
            keepalive_task = asyncio.create_task(
                run_keepalive(target, resolved_settings.keepalive_interval_seconds)
            )
        try:
            yield
        finally:
            if keepalive_task:
                keepalive_task.cancel()
                with suppress(asyncio.CancelledError):
                    await keepalive_task
            state.engine.dispose()

    prod = resolved_settings.env == "production"
    # interactive API docs are for development; production exposes no schema browser
    app = FastAPI(
        title="Munshi API",
        version="0.1.0",
        lifespan=lifespan,
        docs_url=None if prod else "/docs",
        redoc_url=None,
        openapi_url=None if prod else "/openapi.json",
    )
    app.state.container = state

    @app.middleware("http")
    async def request_context_middleware(request: Request, call_next: Any) -> Response:
        req_id = request.headers.get("X-Request-ID") or uuid.uuid4().hex
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(request_id=req_id)
        t0 = time.perf_counter()
        status_code = 500
        try:
            response = await call_next(request)
            status_code = response.status_code
            response.headers["X-Request-ID"] = req_id
            # an API never needs to be framed, sniffed or cached by shared proxies
            response.headers["X-Content-Type-Options"] = "nosniff"
            response.headers["X-Frame-Options"] = "DENY"
            response.headers["Referrer-Policy"] = "no-referrer"
            response.headers["Cache-Control"] = response.headers.get("Cache-Control", "no-store")
            if prod:
                response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
            return response
        finally:
            route = request.scope.get("route")
            route_path = getattr(route, "path", request.url.path)
            state.requests_total.labels(route=route_path, status=str(status_code)).inc()
            duration_ms = round((time.perf_counter() - t0) * 1000.0, 2)
            log.info(
                "http_request",
                method=request.method,
                path=route_path,
                status=status_code,
                ms=duration_ms,
            )
            structlog.contextvars.clear_contextvars()

    app.add_middleware(
        CORSMiddleware,
        allow_origins=resolved_settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/healthz", tags=["ops"])
    def healthz() -> dict[str, str]:
        """Liveness probe endpoint."""
        return {"status": "ok"}

    @app.get("/readyz", tags=["ops"])
    def readyz() -> dict[str, str]:
        """Readiness probe that also touches the database (the keep-alive job pings it so free tiers stay awake)."""
        with state.engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok"}

    @app.get("/metrics", tags=["ops"])
    def metrics() -> Response:
        """Expose Prometheus metrics in text exposition format (development only)."""
        if prod:
            return Response(status_code=404)
        return Response(content=generate_latest(state.registry), media_type=CONTENT_TYPE_LATEST)

    app.include_router(auth.router)
    app.include_router(datasets.router)
    app.include_router(threads.router)
    app.include_router(media.router)
    app.include_router(admin.router)
    app.include_router(feedback.router)
    app.include_router(billing.router)
    return app
