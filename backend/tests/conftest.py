from pathlib import Path

import pytest
from langchain_core.embeddings.fake import DeterministicFakeEmbedding
from langchain_core.language_models.fake_chat_models import FakeListChatModel
from pydantic import Field

from munshi import warehouse
from munshi.demo_data import make_retail_csvs


class RecordingFakeLLM(FakeListChatModel):
    """FakeListChatModel that also records the full text of every prompt it receives."""

    seen: list[str] = Field(default_factory=list)

    def _call(self, messages, stop=None, run_manager=None, **kwargs):
        self.seen.append("\n".join(str(m.content) for m in messages))
        return super()._call(messages, stop=stop, run_manager=run_manager, **kwargs)


@pytest.fixture
def embedder():
    return DeterministicFakeEmbedding(size=64)


@pytest.fixture
def retail_db(tmp_path) -> Path:
    db = tmp_path / "workspace.duckdb"
    for name, data in make_retail_csvs().items():
        warehouse.ingest_csv(db, name, data)
    return db


@pytest.fixture
def make_llm():
    def _make(*responses: str) -> RecordingFakeLLM:
        return RecordingFakeLLM(responses=list(responses))

    return _make
