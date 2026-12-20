"""Keep-alive target selection and failure handling."""

from __future__ import annotations

import asyncio

import httpx

from munshi.config import Settings
from munshi.keepalive import keepalive_target, ping_once


def test_off_by_default() -> None:
    assert keepalive_target(Settings(_env_file=None)) is None


def test_uses_render_external_url() -> None:
    settings = Settings(_env_file=None, RENDER_EXTERNAL_URL="https://munshi-api.onrender.com/")
    assert keepalive_target(settings) == "https://munshi-api.onrender.com/readyz"


def test_explicit_url_wins() -> None:
    settings = Settings(
        _env_file=None,
        keepalive_url="https://api.munshi.shop/readyz",
        RENDER_EXTERNAL_URL="https://munshi-api.onrender.com",
    )
    assert keepalive_target(settings) == "https://api.munshi.shop/readyz"


def _client(handler) -> httpx.AsyncClient:
    return httpx.AsyncClient(transport=httpx.MockTransport(handler))


def test_ping_success() -> None:
    async def go() -> bool:
        async with _client(lambda r: httpx.Response(200)) as c:
            return await ping_once(c, "https://x/readyz")

    assert asyncio.run(go()) is True


def test_ping_failures_never_raise() -> None:
    def boom(_request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("down")

    async def go() -> tuple[bool, bool]:
        async with _client(lambda r: httpx.Response(503)) as bad, _client(boom) as dead:
            return await ping_once(bad, "https://x/readyz"), await ping_once(dead, "https://x/readyz")

    assert asyncio.run(go()) == (False, False)
