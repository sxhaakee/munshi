"""Subscription plan definitions as the single source of truth."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any


@dataclass(frozen=True)
class Plan:
    """Billing tier limits and pricing."""

    id: str
    name: str
    price_inr: int
    questions_per_month: int
    max_datasets: int
    max_rows: int

    def to_dict(self) -> dict[str, Any]:
        """Return a JSON-serializable representation of the plan."""
        return asdict(self)


PLANS: dict[str, Plan] = {
    "free": Plan(
        id="free",
        name="Free",
        price_inr=0,
        questions_per_month=50,
        max_datasets=1,
        max_rows=50_000,
    ),
    "pro": Plan(
        id="pro",
        name="Pro",
        price_inr=999,
        questions_per_month=1_000,
        max_datasets=10,
        max_rows=1_000_000,
    ),
    "business": Plan(
        id="business",
        name="Business",
        price_inr=4999,
        questions_per_month=10_000,
        max_datasets=50,
        max_rows=10_000_000,
    ),
}


def get_plan(plan_id: str) -> Plan:
    """Look up a plan by ID, defaulting to the free plan if unknown."""
    return PLANS.get(plan_id, PLANS["free"])


def list_plans() -> list[dict[str, Any]]:
    """Return all plans ordered by tier as dictionaries."""
    return [plan.to_dict() for plan in PLANS.values()]
