"""Self keep-alive for free hosting.

Render's free plan sleeps an instance after 15 minutes without inbound requests, and the first
request after that waits about 50 seconds while it boots. GitHub's scheduled workflows were meant
to prevent this, but GitHub throttles them to every few hours. So the API requests its own public
URL on a timer: the request leaves the instance and comes back through Render's proxy, which counts
as activity. /readyz also runs SELECT 1, which keeps the Supabase database from pausing.
"""

from __future__ import annotations

import asyncio

import httpx
import structlog

from munshi.config import Settings

log = structlog.get_logger("munshi.keepalive")


def keepalive_target(settings: Settings) -> str | None:
    """Return the URL to ping, or None when keep-alive is off (local development, tests)."""
    if settings.keepalive_url:
        return settings.keepalive_url
    if settings.render_external_url:
        return settings.render_external_url.rstrip("/") + "/readyz"
    return None


async def ping_once(client: httpx.AsyncClient, url: str) -> bool:
    """Request the URL once; never raises, so one failed ping can't stop the loop."""
    try:
        response = await client.get(url)
        if response.status_code >= 400:
            log.warning("keepalive_ping_failed", url=url, status=response.status_code)
            return False
        return True
    except httpx.HTTPError as exc:
        log.warning("keepalive_ping_error", url=url, error=str(exc))
        return False


async def run_keepalive(url: str, interval_seconds: int) -> None:
    """Ping the URL every interval until cancelled at shutdown."""
    log.info("keepalive_started", url=url, interval_seconds=interval_seconds)
    async with httpx.AsyncClient(timeout=60) as client:
        while True:
            await asyncio.sleep(interval_seconds)
            await ping_once(client, url)
