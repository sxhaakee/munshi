"""LLM and embedding factories.

Chat provider (MUNSHI_LLM_PROVIDER = groq | gemini; default: groq when GROQ_API_KEY is set, else gemini):
  - Groq:   GROQ_API_KEY, model MUNSHI_MODEL (default DEFAULT_GROQ_MODEL). Fast, good for latency.
  - Gemini: GOOGLE_API_KEY, model MUNSHI_MODEL (default DEFAULT_GEMINI_MODEL).
Embeddings: Gemini when GOOGLE_API_KEY is set; otherwise HashingEmbedder, a local keyword-hashing
embedder that needs no key (Groq has no embeddings API, and schema search only ranks a few hundred
column descriptions, where lexical overlap works well).

    python -m munshi.llm      # prints the provider in use and, for Groq, the models your key can use
"""

from __future__ import annotations

import hashlib
import math
import os
import re
import sys

from langchain_core.embeddings import Embeddings
from langchain_core.language_models import BaseChatModel

DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"
DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b"
# Free-tier rate limits are per model, so when one model is busy (HTTP 429) the next one answers.
GROQ_FALLBACK_MODELS = ("qwen/qwen3.8-27b", "openai/gpt-oss-20b")
DEFAULT_EMBED_MODEL = "gemini-embedding-001"


def provider() -> str:
    """Return the chat provider to use: explicit MUNSHI_LLM_PROVIDER, else groq if keyed, else gemini."""
    explicit = os.environ.get("MUNSHI_LLM_PROVIDER", "").strip().lower()
    if explicit in {"groq", "gemini"}:
        return explicit
    return "groq" if os.environ.get("GROQ_API_KEY") else "gemini"


def make_llm(model: str | None = None, temperature: float = 0.0) -> BaseChatModel:
    """Create the chat model for the configured provider.

    Groq is wrapped with fallbacks: other free Groq models (separate rate limits), then Gemini when a
    GOOGLE_API_KEY is set. Each model retries with backoff before handing over, so a busy minute on
    the free tier slows an answer down instead of failing it."""
    if provider() == "groq":
        from langchain_groq import ChatGroq

        primary_name = model or os.environ.get("MUNSHI_MODEL") or DEFAULT_GROQ_MODEL
        primary = ChatGroq(model=primary_name, temperature=temperature, max_retries=3)
        fallbacks: list[BaseChatModel] = [
            ChatGroq(model=name, temperature=temperature, max_retries=2)
            for name in GROQ_FALLBACK_MODELS
            if name != primary_name
        ]
        if os.environ.get("GOOGLE_API_KEY"):
            fallbacks.append(_gemini(None, temperature))
        return primary.with_fallbacks(fallbacks) if fallbacks else primary  # type: ignore[return-value]
    return _gemini(model, temperature)


def _gemini(model: str | None, temperature: float) -> BaseChatModel:
    from langchain_google_genai import ChatGoogleGenerativeAI

    gemini_model = model or (os.environ.get("MUNSHI_MODEL") if provider() == "gemini" else None)
    kwargs: dict[str, object] = {
        "model": gemini_model or DEFAULT_GEMINI_MODEL,
        "temperature": temperature,
    }
    if os.environ.get("GOOGLE_API_KEY"):
        kwargs["google_api_key"] = os.environ["GOOGLE_API_KEY"]
    return ChatGoogleGenerativeAI(**kwargs)


class HashingEmbedder(Embeddings):
    """Deterministic, keyless embeddings from hashed word and character n-grams (L2-normalised)."""

    def __init__(self, size: int = 512) -> None:
        self.size = size

    def _vector(self, text: str) -> list[float]:
        vec = [0.0] * self.size
        words = re.findall(r"[a-z0-9]+", text.lower().replace("_", " "))
        grams = words + [w[i : i + 3] for w in words for i in range(max(1, len(w) - 2))]
        for gram in grams:
            h = int.from_bytes(hashlib.blake2b(gram.encode(), digest_size=8).digest(), "big")
            vec[h % self.size] += 1.0 if (h >> 63) == 0 else -1.0
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return [self._vector(t) for t in texts]

    def embed_query(self, text: str) -> list[float]:
        return self._vector(text)


def make_embedder(model: str | None = None) -> Embeddings:
    """Gemini embeddings when GOOGLE_API_KEY is set, else the local HashingEmbedder."""
    if not os.environ.get("GOOGLE_API_KEY"):
        return HashingEmbedder()
    from langchain_google_genai import GoogleGenerativeAIEmbeddings

    return GoogleGenerativeAIEmbeddings(
        model=model or DEFAULT_EMBED_MODEL, google_api_key=os.environ["GOOGLE_API_KEY"]
    )


def _main() -> int:
    p = provider()
    embed = "gemini" if os.environ.get("GOOGLE_API_KEY") else "local hashing"
    print(f"chat provider: {p} · embeddings: {embed}")
    if p == "groq":
        import httpx

        key = os.environ.get("GROQ_API_KEY", "")
        r = httpx.get("https://api.groq.com/openai/v1/models", headers={"Authorization": f"Bearer {key}"})
        r.raise_for_status()
        for m in sorted(x["id"] for x in r.json()["data"]):
            print(" ", m)
    return 0


if __name__ == "__main__":
    sys.exit(_main())
