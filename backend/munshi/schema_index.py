"""Embedding-based schema index for retrieving relevant columns without PII samples."""

from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from langchain_core.embeddings import Embeddings

from munshi.warehouse import ColumnProfile, TableProfile


@dataclass
class ColumnDoc:
    """Searchable text representation of a single database column."""

    table: str
    column: str
    dtype: str
    text: str


def _format_column_doc(table: TableProfile, col: ColumnProfile) -> str:
    base = f"table {table.name} ({table.row_count} rows), column {col.name} ({col.dtype})"
    if col.pii:
        return f"{base} [PII restricted]"
    if col.values:
        return f"{base}, all values: {' | '.join(col.values)}"
    if col.value_range:
        return f"{base}, range {col.value_range[0]} to {col.value_range[1]}"
    if col.samples:
        return f"{base}, samples: {', '.join(col.samples)}"
    return base


class SchemaIndex:
    """In-memory vector index over TableProfile columns using cosine similarity."""

    def __init__(self, embedder: Embeddings) -> None:
        self.embedder = embedder
        self.docs: list[ColumnDoc] = []
        self._matrix: np.ndarray | None = None

    def build(self, profiles: list[TableProfile]) -> None:
        """Build column documents and normalized embedding matrix from table profiles."""
        self.docs = [
            ColumnDoc(
                table=table.name,
                column=col.name,
                dtype=col.dtype,
                text=_format_column_doc(table, col),
            )
            for table in profiles
            for col in table.columns
        ]
        if not self.docs:
            self._matrix = None
            return

        vectors = np.asarray(
            self.embedder.embed_documents([doc.text for doc in self.docs]),
            dtype=np.float32,
        )
        norms = np.linalg.norm(vectors, axis=1, keepdims=True)
        norms = np.where(norms == 0, 1.0, norms)
        self._matrix = vectors / norms

    def search(self, question: str, k: int = 8) -> list[ColumnDoc]:
        """Return up to k ColumnDocs ranked by cosine similarity to question."""
        if not self.docs or self._matrix is None or k <= 0:
            return []

        q_vec = np.asarray(self.embedder.embed_query(question), dtype=np.float32)
        q_norm = float(np.linalg.norm(q_vec))
        if q_norm > 0:
            q_vec = q_vec / q_norm

        scores = self._matrix @ q_vec
        top_k = min(k, len(self.docs))
        indices = np.argsort(-scores, kind="stable")[:top_k]
        return [self.docs[int(idx)] for idx in indices]
