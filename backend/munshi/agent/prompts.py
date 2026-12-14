"""Prompt builders for the Munshi LangGraph SQL and answer nodes."""

from __future__ import annotations

import json

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage

from munshi.warehouse import QueryResult

_SQL_SYSTEM_PROMPT = """You are Munshi, a trustworthy AI data analyst for small and mid-size businesses.
Given the database schema below, write a single DuckDB SELECT query to answer the user's question.

Rules:
1. Respond with ONLY valid JSON:
   - For data questions: {{"sql": "SELECT ..."}}
   - For greetings or non-data chat: {{"sql": null, "reply": "..."}}
2. Write ONLY a single read-only SELECT (or WITH ... SELECT) query using only the listed tables and columns.
3. NEVER select PII columns marked [PII restricted] or use SELECT * on tables that contain PII columns.
4. Do not use file-reading or system functions (read_csv*, read_parquet, glob, PRAGMA, etc.).

Database schema:
{schema_context}"""

_FIX_SYSTEM_PROMPT = """You are Munshi, a trustworthy AI data analyst.
The previous DuckDB SQL query failed validation or execution. Fix it using ONLY the listed tables and columns.
Respond with ONLY valid JSON: {{"sql": "SELECT ..."}} (or {{"sql": null, "reply": "..."}} if impossible).

Database schema:
{schema_context}"""

_ANSWER_SYSTEM_PROMPT = (
    "You are Munshi, a helpful business data analyst. "
    "Write a concise, accurate one-paragraph answer to the user's question based strictly on the query results. "
    "Do not invent numbers not present in the results."
)


def _history_messages(history: list[dict[str, str]], limit: int = 6) -> list[BaseMessage]:
    msgs: list[BaseMessage] = []
    for item in history[-limit:]:
        role = item.get("role")
        content = item.get("content", "")
        if role == "user":
            msgs.append(HumanMessage(content=content))
        elif role == "assistant":
            msgs.append(AIMessage(content=content))
    return msgs


def write_sql_messages(
    question: str,
    schema_context: str,
    history: list[dict[str, str]],
) -> list[BaseMessage]:
    """Build chat messages for generating initial SQL or a non-data reply."""
    messages: list[BaseMessage] = [
        SystemMessage(content=_SQL_SYSTEM_PROMPT.format(schema_context=schema_context)),
    ]
    messages.extend(_history_messages(history))
    messages.append(HumanMessage(content=question))
    return messages


def fix_sql_messages(
    question: str,
    schema_context: str,
    failed_sql: str,
    error: str,
) -> list[BaseMessage]:
    """Build chat messages asking the LLM to repair a failed or unsafe SQL query."""
    user_content = (
        f"Question: {question}\n\n"
        f"Failed SQL:\n{failed_sql}\n\n"
        f"Error:\n{error}\n\n"
        "Return corrected JSON."
    )
    return [
        SystemMessage(content=_FIX_SYSTEM_PROMPT.format(schema_context=schema_context)),
        HumanMessage(content=user_content),
    ]


def answer_messages(
    question: str,
    sql: str,
    result: QueryResult,
    max_rows_in_prompt: int = 50,
) -> list[BaseMessage]:
    """Build chat messages for summarizing query results into a natural-language answer."""
    preview_rows = result.rows[:max_rows_in_prompt]
    payload = {
        "columns": result.columns,
        "rows": preview_rows,
        "rows_shown": len(preview_rows),
        "total_rows_returned": len(result.rows),
        "truncated": result.truncated or len(result.rows) > max_rows_in_prompt,
    }
    user_content = (
        f"Question: {question}\n\n"
        f"SQL executed:\n{sql}\n\n"
        f"Query result (JSON):\n{json.dumps(payload)}"
    )
    return [
        SystemMessage(content=_ANSWER_SYSTEM_PROMPT),
        HumanMessage(content=user_content),
    ]
