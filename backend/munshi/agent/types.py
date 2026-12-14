"""Public result and trace step dataclasses for the Munshi agent."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Any

from munshi.warehouse import QueryResult


@dataclass
class Step:
    """Single node execution trace emitted during an agent run."""

    node: str
    ms: float
    detail: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        """Convert this step to a JSON-serializable dictionary."""
        return {"node": self.node, "ms": self.ms, "detail": self.detail}


@dataclass
class AgentResult:
    """Final structured output of an Agent.ask() call."""

    answer: str
    sql: str | None
    result: QueryResult | None
    chart: dict[str, Any] | None
    steps: list[Step]
    error: str | None

    def to_dict(self) -> dict[str, Any]:
        """Convert this result and all nested dataclasses to a JSON-serializable dict."""
        return {
            "answer": self.answer,
            "sql": self.sql,
            "result": asdict(self.result) if self.result is not None else None,
            "chart": self.chart,
            "steps": [step.to_dict() for step in self.steps],
            "error": self.error,
        }
