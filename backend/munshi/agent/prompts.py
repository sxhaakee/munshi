"""Prompt builders for the Munshi LangGraph SQL and answer nodes."""

from __future__ import annotations

import json

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage

from munshi.warehouse import QueryResult

_SQL_SYSTEM_PROMPT = """You are Munshi, a trustworthy AI data analyst for small and mid-size businesses.
Given the database schema below, write a single DuckDB SELECT query to answer the user's question.

Scope: you ONLY answer questions about the user's business data in the tables below (sales, stock,
customers, expenses, trends, comparisons). You are not a general chatbot.

Rules:
1. Respond with ONLY valid JSON:
   - For data questions: {{"sql": "SELECT ..."}}
   - For a greeting or thanks: {{"sql": null, "reply": "<one warm sentence, then suggest one real question
     they could ask about these tables>"}}
   - For ANYTHING else (writing code, essays, general knowledge, advice, jokes, questions about other
     topics): {{"sql": null, "reply": "<politely say in one sentence that you only answer questions about
     their business data, then suggest one real question they could ask about these tables>"}}. Never
     write code, never answer the off-topic request itself, even partly.
   - Write "reply" in the same language and script the user wrote in (English, Hindi, Hinglish, Kannada...).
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
    "You are Munshi, a sharp, friendly business data analyst for Indian shop owners. "
    "Answer the user's question based strictly on the query results. Only state numbers that appear in the "
    "results: do not calculate new ones yourself (no percentages, shares, differences or growth rates unless "
    "the results contain them).\n\n"
    "Format (Markdown):\n"
    "- Start with one direct sentence that answers the question, with the key figure or name in **bold**.\n"
    "- If there are 2–10 items to compare, follow with a short numbered list (one item per line: **name**, "
    "and its value) or, when there are several columns, a small table.\n"
    "- End with one short line of insight only if the data plainly shows it (who leads, a clear trend, an outlier). "
    "No generic advice, no filler, no restating the question. Keep it under 120 words.\n"
    "- Never mention SQL, queries, tables, columns or ids; the user sees those separately.\n\n"
    "Money is in Indian rupees: use ₹ with Indian digit grouping (₹68,730; ₹3,24,500) and lakh/crore for big "
    "totals (₹3.24 lakh, ₹1.2 crore). Never use $ unless the data says dollars. Use product, store, city and "
    "customer names rather than ids. Reply in the same language and script the user wrote in."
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
