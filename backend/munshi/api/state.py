"""Application state container: DB, agent cache, rate limiter, and Prometheus metrics."""

from __future__ import annotations

import os
import threading
import time
from pathlib import Path
from typing import Any

from langgraph.checkpoint.memory import InMemorySaver
from prometheus_client import CollectorRegistry, Counter, Histogram
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from munshi.agent import Agent
from munshi.config import Settings
from munshi.db import make_engine, make_session_factory


class AppState:
    """In-process state shared across requests for a FastAPI app instance."""

    def __init__(
        self,
        settings: Settings,
        llm: Any | None = None,
        embedder: Any | None = None,
    ) -> None:
        self.settings = settings
        Path(settings.data_dir).mkdir(parents=True, exist_ok=True)
        self.engine: Engine = make_engine(settings.database_url)
        self.session_factory: sessionmaker[Session] = make_session_factory(self.engine)

        self._llm = llm
        self._embedder = embedder
        self.checkpointer = InMemorySaver()
        self._agents: dict[str, Agent] = {}
        self._rate_windows: dict[str, tuple[int, int]] = {}
        self._lock = threading.Lock()

        self.registry = CollectorRegistry()
        self.requests_total = Counter(
            "munshi_requests_total",
            "Total HTTP requests",
            ["route", "status"],
            registry=self.registry,
        )
        self.agent_latency_seconds = Histogram(
            "munshi_agent_duration_seconds",
            "Agent execution duration in seconds",
            registry=self.registry,
        )
        self.questions_total = Counter(
            "munshi_questions_total",
            "Total questions asked to the agent",
            registry=self.registry,
        )

    def user_db_path(self, user_id: str) -> Path:
        """Return the per-user DuckDB warehouse path."""
        return Path(self.settings.data_dir) / f"{user_id}.duckdb"

    def _resolve_models(self) -> tuple[Any, Any]:
        if self._llm is None or self._embedder is None:
            # llm.py reads the process environment; values from .env only live in Settings.
            exports = {
                "GOOGLE_API_KEY": self.settings.google_api_key,
                "GROQ_API_KEY": self.settings.groq_api_key,
                "MUNSHI_LLM_PROVIDER": self.settings.llm_provider,
                "MUNSHI_MODEL": self.settings.model,
            }
            for name, value in exports.items():
                if value and name not in os.environ:
                    os.environ[name] = value
            from munshi.llm import make_embedder, make_llm

            if self._llm is None:
                self._llm = make_llm()
            if self._embedder is None:
                self._embedder = make_embedder()
        return self._llm, self._embedder

    def get_agent(self, user_id: str) -> Agent:
        """Return the cached Agent for a user, building it lazily if missing."""
        with self._lock:
            cached = self._agents.get(user_id)
            if cached is not None:
                return cached
            llm, embedder = self._resolve_models()
        agent = Agent(
            llm=llm,
            embedder=embedder,
            db_path=self.user_db_path(user_id),
            checkpointer=self.checkpointer,
        )
        with self._lock:
            existing = self._agents.get(user_id)
            if existing is not None:
                return existing
            self._agents[user_id] = agent
            return agent

    def invalidate_agent(self, user_id: str) -> None:
        """Evict a user's cached Agent so it rebuilds on next query."""
        with self._lock:
            self._agents.pop(user_id, None)

    def check_rate_limit(self, user_id: str) -> bool:
        """Apply a fixed-window per-minute rate limit for the given user."""
        limit = self.settings.rate_limit_per_minute
        if limit <= 0:
            return False
        bucket = int(time.time() // 60)
        with self._lock:
            prev_bucket, count = self._rate_windows.get(user_id, (bucket, 0))
            if prev_bucket != bucket:
                count = 0
            if count >= limit:
                self._rate_windows[user_id] = (bucket, count)
                return False
            self._rate_windows[user_id] = (bucket, count + 1)
            return True
