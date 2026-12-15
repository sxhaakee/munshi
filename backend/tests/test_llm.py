"""Provider selection and the keyless embedder (no network)."""
import numpy as np

from munshi import llm


def test_provider_selection(monkeypatch):
    monkeypatch.delenv("MUNSHI_LLM_PROVIDER", raising=False)
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    assert llm.provider() == "gemini"
    monkeypatch.setenv("GROQ_API_KEY", "gsk_dummy")
    assert llm.provider() == "groq"
    monkeypatch.setenv("MUNSHI_LLM_PROVIDER", "gemini")
    assert llm.provider() == "gemini"


def test_groq_model_from_env(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "gsk_dummy")
    monkeypatch.setenv("MUNSHI_MODEL", "some-groq-model")
    monkeypatch.delenv("MUNSHI_LLM_PROVIDER", raising=False)
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    m = llm.make_llm()
    # primary model from env, then free Groq fallbacks with separate rate limits
    assert type(m.runnable).__name__ == "ChatGroq" and m.runnable.model_name == "some-groq-model"
    assert [f.model_name for f in m.fallbacks] == list(llm.GROQ_FALLBACK_MODELS)


def test_keyless_embedder_ranks_related_columns(monkeypatch):
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    e = llm.make_embedder()
    assert isinstance(e, llm.HashingEmbedder)
    q = np.array(e.embed_query("total revenue by city"))
    docs = ["table sales column revenue type DOUBLE", "table returns column reason type VARCHAR",
            "table stores column city type VARCHAR"]
    sims = [float(q @ np.array(v)) for v in e.embed_documents(docs)]
    assert sims[0] > sims[1] and sims[2] > sims[1]
    assert e.embed_query("x") == e.embed_query("x")
