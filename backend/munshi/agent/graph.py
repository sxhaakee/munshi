"""LangGraph StateGraph implementation for the Munshi analytical agent."""

from __future__ import annotations

import datetime
import json
import logging
import operator
import re
import time
from collections.abc import Callable, Iterator
from pathlib import Path
from typing import Annotated, Any, TypedDict

import duckdb
from langchain_core.embeddings import Embeddings
from langchain_core.language_models.chat_models import BaseChatModel
from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.checkpoint.serde.jsonplus import JsonPlusSerializer
from langgraph.graph import END, StateGraph

from munshi import grounding, sql_guard, warehouse
from munshi.agent.prompts import answer_language, answer_messages, fix_sql_messages, write_sql_messages
from munshi.agent.types import AgentResult, Step
from munshi.schema_index import SchemaIndex
from munshi.sql_guard import UnsafeSQL
from munshi.warehouse import QueryResult, TableProfile

logger = logging.getLogger(__name__)

_FIXED_FAILURE_ANSWER = (
    "I tried a few ways but couldn't work that one out from your data, so I won't guess. "
    "Could you ask it a little differently? For example, name the column or the period: "
    "\"total sales in September\" or \"top 5 items by amount\"."
)


def make_checkpointer() -> InMemorySaver:
    """Conversation memory that only deserialises Munshi's own result types."""
    serde = JsonPlusSerializer(
        allowed_msgpack_modules=[("munshi.warehouse", "QueryResult"), ("munshi.agent.types", "Step")]
    )
    return InMemorySaver(serde=serde)
_FENCE_RE = re.compile(r"^```(?:json)?\s*\n?(.*?)\n?```\s*$", re.DOTALL | re.IGNORECASE)
_DATE_STR_RE = re.compile(
    r"^\d{4}-\d{2}(?:-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?)?$"
)
_MAX_ANSWER_ROWS = 50


class _AgentState(TypedDict):
    question: str
    history: Annotated[list[dict[str, str]], operator.add]
    schema_context: str
    sql: str | None
    guarded_sql: str | None
    result: QueryResult | None
    chart: dict[str, Any] | None
    answer: str
    error: str | None
    error_kind: str | None
    fix_attempts: int
    note: str | None
    language: str | None
    steps: list[Step]


def _parse_sql_json(raw: str) -> tuple[str | None, str | None]:
    text = raw.strip()
    match = _FENCE_RE.match(text)
    if match:
        text = match.group(1).strip()

    data: dict[str, Any] | None = None
    try:
        parsed = json.loads(text)
        if isinstance(parsed, dict):
            data = parsed
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end > start:
            try:
                parsed = json.loads(text[start : end + 1])
                if isinstance(parsed, dict):
                    data = parsed
            except json.JSONDecodeError:
                data = None

    if data is None:
        return None, text or _FIXED_FAILURE_ANSWER

    sql_val = data.get("sql")
    reply_val = data.get("reply")
    if isinstance(sql_val, str) and sql_val.strip():
        return sql_val.strip(), str(reply_val) if reply_val is not None else None
    reply_text = str(reply_val) if reply_val is not None else _FIXED_FAILURE_ANSWER
    return None, reply_text


def _parse_note(raw: str) -> str | None:
    """The optional "note" (stated assumption) from the SQL writer's JSON."""
    text = raw.strip()
    match = _FENCE_RE.match(text)
    if match:
        text = match.group(1).strip()
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        return None
    try:
        data = json.loads(text[start : end + 1])
    except json.JSONDecodeError:
        return None
    note = data.get("note") if isinstance(data, dict) else None
    return str(note).strip()[:300] if isinstance(note, str) and note.strip() else None


def _is_date_or_timestamp(value: Any) -> bool:
    if isinstance(value, (datetime.date, datetime.datetime)):
        return True
    if isinstance(value, str):
        return bool(_DATE_STR_RE.match(value.strip()))
    return False


def _choose_chart(result: QueryResult | None) -> dict[str, Any] | None:
    if result is None or len(result.columns) != 2 or not result.rows:
        return None
    x_col, y_col = result.columns
    x_vals = [row[0] for row in result.rows if row[0] is not None]
    y_vals = [row[1] for row in result.rows if row[1] is not None]
    if not x_vals or not y_vals:
        return None
    if not all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in y_vals):
        return None
    if all(_is_date_or_timestamp(v) for v in x_vals):
        return {"type": "line", "x": x_col, "y": y_col}
    if all(isinstance(v, str) for v in x_vals):
        return {"type": "bar", "x": x_col, "y": y_col}
    return None


def _format_schema_context(
    profiles: list[TableProfile],
    hits: list[Any],
    index_docs: list[Any],
) -> str:
    hit_tables = {doc.table for doc in hits}
    docs_by_table: dict[str, list[str]] = {}
    for doc in index_docs:
        docs_by_table.setdefault(doc.table, []).append(doc.text)

    sections: list[str] = []
    for table in profiles:
        if table.name in hit_tables or not hit_tables:
            sections.append("\n".join(docs_by_table.get(table.name, [])))
        else:
            cols = ", ".join(
                f"{c.name} ({c.dtype}{', PII' if c.pii else ''})" for c in table.columns
            )
            sections.append(f"table {table.name} ({table.row_count} rows): {cols}")
    return "\n".join(s for s in sections if s)


def _initial_state(question: str, language: str | None = None) -> _AgentState:
    return {
        "question": question,
        "history": [],
        "schema_context": "",
        "sql": None,
        "guarded_sql": None,
        "result": None,
        "chart": None,
        "answer": "",
        "error": None,
        "error_kind": None,
        "fix_attempts": 0,
        "note": None,
        "language": language,
        "steps": [],
    }


def _to_agent_result(state: dict[str, Any]) -> AgentResult:
    return AgentResult(
        answer=state.get("answer", ""),
        sql=state.get("guarded_sql") if state.get("guarded_sql") is not None else state.get("sql"),
        result=state.get("result"),
        chart=state.get("chart"),
        steps=list(state.get("steps", [])),
        error=state.get("error"),
    )


class Agent:
    """LangGraph-powered analytics agent backed by a read-only DuckDB warehouse."""

    def __init__(
        self,
        llm: BaseChatModel,
        embedder: Embeddings,
        db_path: str | Path,
        checkpointer: BaseCheckpointSaver[Any] | None = None,
        max_rows: int = 1000,
        max_fix_attempts: int = 2,
        on_step: Callable[[Step], None] | None = None,
    ) -> None:
        self._llm = llm
        self._embedder = embedder
        self._db_path = Path(db_path)
        self._checkpointer = checkpointer if checkpointer is not None else make_checkpointer()
        self._max_rows = max_rows
        self._max_fix_attempts = max_fix_attempts
        self._on_step = on_step

        self._profiles = warehouse.list_tables(self._db_path)
        self._index = SchemaIndex(embedder)
        self._index.build(self._profiles)
        self._allowed_tables = {p.name for p in self._profiles}
        self._pii_columns = {p.name: {c.name for c in p.columns if c.pii} for p in self._profiles}

        self._graph = self._compile_graph()

    def _emit_step(self, state: _AgentState, node: str, t0: float, detail: dict[str, Any]) -> list[Step]:
        ms = round((time.perf_counter() - t0) * 1000.0, 2)
        step = Step(node=node, ms=ms, detail=detail)
        if self._on_step is not None:
            self._on_step(step)
        return [*state["steps"], step]

    def _node_retrieve_schema(self, state: _AgentState) -> dict[str, Any]:
        t0 = time.perf_counter()
        hits = self._index.search(state["question"], k=8)
        schema_context = _format_schema_context(self._profiles, hits, self._index.docs)
        hit_tables = sorted({doc.table for doc in hits})
        steps = self._emit_step(
            state,
            "retrieve_schema",
            t0,
            {"tables": hit_tables, "columns": len(hits)},
        )
        return {"schema_context": schema_context, "steps": steps}

    def _node_write_sql(self, state: _AgentState) -> dict[str, Any]:
        t0 = time.perf_counter()
        msgs = write_sql_messages(
            state["question"], state["schema_context"], state.get("history", []), state.get("language")
        )
        resp = self._llm.invoke(msgs)
        sql, reply = _parse_sql_json(str(resp.content))
        if sql is None:
            answer = reply or _FIXED_FAILURE_ANSWER
            steps = self._emit_step(state, "write_sql", t0, {"sql": None})
            return {
                "sql": None,
                "answer": answer,
                "history": [
                    {"role": "user", "content": state["question"]},
                    {"role": "assistant", "content": answer},
                ],
                "steps": steps,
            }
        note = _parse_note(str(resp.content))
        steps = self._emit_step(state, "write_sql", t0, {"sql": sql, "note": note})
        return {"sql": sql, "note": note, "error": None, "error_kind": None, "steps": steps}

    def _node_guard_sql(self, state: _AgentState) -> dict[str, Any]:
        t0 = time.perf_counter()
        raw_sql = state.get("sql") or ""
        try:
            safe_sql = sql_guard.guard(
                raw_sql,
                self._allowed_tables,
                self._pii_columns,
                max_rows=self._max_rows,
            )
            steps = self._emit_step(state, "guard_sql", t0, {"ok": True, "sql": safe_sql})
            return {"guarded_sql": safe_sql, "error": None, "error_kind": None, "steps": steps}
        except UnsafeSQL as exc:
            error_msg = f"Unsafe SQL: {exc.reason}"
            steps = self._emit_step(state, "guard_sql", t0, {"ok": False, "reason": exc.reason})
            update: dict[str, Any] = {
                "guarded_sql": None,
                "error": error_msg,
                "error_kind": "guard",
                "steps": steps,
            }
            if state["fix_attempts"] >= self._max_fix_attempts:
                update["answer"] = _FIXED_FAILURE_ANSWER
                update["result"] = None
                update["chart"] = None
                update["history"] = [
                    {"role": "user", "content": state["question"]},
                    {"role": "assistant", "content": _FIXED_FAILURE_ANSWER},
                ]
            return update

    def _node_run_sql(self, state: _AgentState) -> dict[str, Any]:
        t0 = time.perf_counter()
        safe_sql = state.get("guarded_sql") or ""
        try:
            res = warehouse.run_readonly(self._db_path, safe_sql, max_rows=self._max_rows)
            steps = self._emit_step(
                state,
                "run_sql",
                t0,
                {"ok": True, "rows": len(res.rows), "truncated": res.truncated},
            )
            return {"result": res, "error": None, "error_kind": None, "steps": steps}
        except (duckdb.Error, ValueError, RuntimeError, OSError) as exc:
            logger.warning("SQL execution failed: %s", exc)
            error_msg = f"Query execution failed: {exc}"
            steps = self._emit_step(state, "run_sql", t0, {"ok": False, "error": str(exc)})
            update: dict[str, Any] = {
                "result": None,
                "error": error_msg,
                "error_kind": "exec",
                "steps": steps,
            }
            if state["fix_attempts"] >= self._max_fix_attempts:
                update["answer"] = _FIXED_FAILURE_ANSWER
                update["chart"] = None
                update["history"] = [
                    {"role": "user", "content": state["question"]},
                    {"role": "assistant", "content": _FIXED_FAILURE_ANSWER},
                ]
            return update

    def _node_fix_sql(self, state: _AgentState) -> dict[str, Any]:
        t0 = time.perf_counter()
        failed_sql = state.get("guarded_sql") or state.get("sql") or ""
        error_msg = state.get("error") or "Unknown error"
        msgs = fix_sql_messages(state["question"], state["schema_context"], failed_sql, error_msg)
        resp = self._llm.invoke(msgs)
        sql, reply = _parse_sql_json(str(resp.content))
        attempt = state["fix_attempts"] + 1
        if sql is None:
            answer = reply or _FIXED_FAILURE_ANSWER
            steps = self._emit_step(state, "fix_sql", t0, {"attempt": attempt, "sql": None})
            return {
                "sql": None,
                "fix_attempts": attempt,
                "answer": answer,
                "history": [
                    {"role": "user", "content": state["question"]},
                    {"role": "assistant", "content": answer},
                ],
                "steps": steps,
            }
        steps = self._emit_step(state, "fix_sql", t0, {"attempt": attempt, "sql": sql})
        return {
            "sql": sql,
            "guarded_sql": None,
            "error": None,
            "error_kind": None,
            "fix_attempts": attempt,
            "steps": steps,
        }

    def _node_make_chart(self, state: _AgentState) -> dict[str, Any]:
        t0 = time.perf_counter()
        chart = _choose_chart(state.get("result"))
        steps = self._emit_step(state, "make_chart", t0, {"chart": chart})
        return {"chart": chart, "steps": steps}

    def _node_answer(self, state: _AgentState) -> dict[str, Any]:
        """Write the answer, then prove it: every figure and name must come from the result."""
        t0 = time.perf_counter()
        result = state.get("result")
        sql = state.get("guarded_sql") or state.get("sql") or ""
        note = state.get("note")
        question = state["question"]
        verify: dict[str, Any]

        if result is None:
            answer_text = _FIXED_FAILURE_ANSWER
            verify = {"status": "no_result", "checked": 0}
        elif grounding.is_empty(result):
            # nothing to summarise: never let a model narrate an empty result
            answer_text = grounding.no_rows_answer(note)
            verify = {"status": "no_rows", "checked": 0}
        else:
            language = state.get("language")
            answer_text = self._draft_answer(question, sql, result, note, language=language)
            check = grounding.verify_answer(answer_text, result, question, note)
            if check.ok:
                verify = {"status": "verified", "checked": check.checked}
            else:
                first_unsupported = check.unsupported
                answer_text = self._draft_answer(
                    question, sql, result, note, unsupported=check.unsupported, language=language
                )
                check = grounding.verify_answer(answer_text, result, question, note)
                if check.ok:
                    verify = {"status": "repaired", "checked": check.checked, "removed": first_unsupported}
                else:
                    logger.warning("answer not grounded after repair: %s", check.unsupported)
                    answer_text = grounding.fallback_answer(result)
                    verify = {"status": "fallback", "checked": 0, "removed": check.unsupported}
            if result.truncated:
                answer_text += f"\n\n_Only the first {len(result.rows)} rows were read; the answer covers those._"

        steps = self._emit_step(state, "answer", t0, {"chars": len(answer_text)})
        t1 = time.perf_counter()
        steps = self._emit_step({**state, "steps": steps}, "verify", t1, verify)
        return {
            "answer": answer_text,
            "history": [
                {"role": "user", "content": question},
                {"role": "assistant", "content": answer_text},
            ],
            "steps": steps,
        }

    def _draft_answer(
        self,
        question: str,
        sql: str,
        result: QueryResult,
        note: str | None,
        unsupported: list[str] | None = None,
        language: str | None = None,
    ) -> str:
        msgs = answer_messages(
            question,
            sql,
            result,
            max_rows_in_prompt=_MAX_ANSWER_ROWS,
            note=note,
            unsupported=unsupported,
            language=language,
        )
        return str(self._llm.invoke(msgs).content).strip()

    def _route_after_write(self, state: _AgentState) -> str:
        return "end" if state.get("sql") is None else "guard_sql"

    def _route_after_guard(self, state: _AgentState) -> str:
        if state.get("error") is None:
            return "run_sql"
        if state["fix_attempts"] < self._max_fix_attempts:
            return "fix_sql"
        return "end"

    def _route_after_run(self, state: _AgentState) -> str:
        if state.get("error") is None:
            return "make_chart"
        if state["fix_attempts"] < self._max_fix_attempts:
            return "fix_sql"
        return "end"

    def _route_after_fix(self, state: _AgentState) -> str:
        return "end" if state.get("sql") is None else "guard_sql"

    def _compile_graph(self):
        graph = StateGraph(_AgentState)
        graph.add_node("retrieve_schema", self._node_retrieve_schema)
        graph.add_node("write_sql", self._node_write_sql)
        graph.add_node("guard_sql", self._node_guard_sql)
        graph.add_node("run_sql", self._node_run_sql)
        graph.add_node("fix_sql", self._node_fix_sql)
        graph.add_node("make_chart", self._node_make_chart)
        graph.add_node("answer", self._node_answer)

        graph.set_entry_point("retrieve_schema")
        graph.add_edge("retrieve_schema", "write_sql")
        graph.add_conditional_edges(
            "write_sql",
            self._route_after_write,
            {"guard_sql": "guard_sql", "end": END},
        )
        graph.add_conditional_edges(
            "guard_sql",
            self._route_after_guard,
            {"run_sql": "run_sql", "fix_sql": "fix_sql", "end": END},
        )
        graph.add_conditional_edges(
            "run_sql",
            self._route_after_run,
            {"make_chart": "make_chart", "fix_sql": "fix_sql", "end": END},
        )
        graph.add_conditional_edges(
            "fix_sql",
            self._route_after_fix,
            {"guard_sql": "guard_sql", "end": END},
        )
        graph.add_edge("make_chart", "answer")
        graph.add_edge("answer", END)
        return graph.compile(checkpointer=self._checkpointer)

    def ask(self, question: str, thread_id: str, language: str | None = None) -> AgentResult:
        """Run the agent on a question within a thread and return the final AgentResult."""
        config = {"configurable": {"thread_id": thread_id}}
        initial = _initial_state(question, answer_language(question, language))
        final_state = self._graph.invoke(initial, config=config)
        return _to_agent_result(final_state)

    def stream(self, question: str, thread_id: str, language: str | None = None) -> Iterator[dict[str, Any]]:
        """Stream step events as nodes finish, followed by a final result event."""
        config = {"configurable": {"thread_id": thread_id}}
        initial = _initial_state(question, answer_language(question, language))
        seen = 0  # a node may add more than one step (answer + verify)
        for chunk in self._graph.stream(initial, config=config, stream_mode="updates"):
            if not isinstance(chunk, dict):
                continue
            for update in chunk.values():
                if isinstance(update, dict) and update.get("steps"):
                    for step in update["steps"][seen:]:
                        yield {"type": "step", "node": step.node, "ms": step.ms, "detail": step.detail}
                    seen = len(update["steps"])
        snapshot = self._graph.get_state(config)
        final_values = snapshot.values if snapshot else initial
        yield {"type": "final", "result": _to_agent_result(final_values).to_dict()}
