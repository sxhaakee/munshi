"""ASGI entrypoint for uvicorn (uvicorn munshi.main:app)."""

from __future__ import annotations

from munshi.api.app import create_app

app = create_app()
