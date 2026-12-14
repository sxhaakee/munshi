"""Gemini LLM and embedding model factories."""

from __future__ import annotations

import os

from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings

DEFAULT_CHAT_MODEL = "gemini-2.5-flash"
DEFAULT_EMBED_MODEL = "gemini-embedding-001"


def make_llm(model: str | None = None, temperature: float = 0.0) -> ChatGoogleGenerativeAI:
    """Create a Gemini chat model configured from GOOGLE_API_KEY and MUNSHI_MODEL."""
    resolved_model = model or os.environ.get("MUNSHI_MODEL") or DEFAULT_CHAT_MODEL
    api_key = os.environ.get("GOOGLE_API_KEY")
    kwargs: dict[str, object] = {"model": resolved_model, "temperature": temperature}
    if api_key:
        kwargs["google_api_key"] = api_key
    return ChatGoogleGenerativeAI(**kwargs)


def make_embedder(model: str | None = None) -> GoogleGenerativeAIEmbeddings:
    """Create a Gemini embeddings client configured from GOOGLE_API_KEY."""
    resolved_model = model or DEFAULT_EMBED_MODEL
    api_key = os.environ.get("GOOGLE_API_KEY")
    kwargs: dict[str, object] = {"model": resolved_model}
    if api_key:
        kwargs["google_api_key"] = api_key
    return GoogleGenerativeAIEmbeddings(**kwargs)
