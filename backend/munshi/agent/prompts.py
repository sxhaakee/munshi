"""Prompt builders for the Munshi LangGraph SQL and answer nodes."""

from __future__ import annotations

import datetime
import json

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage

from munshi.warehouse import QueryResult

_SQL_SYSTEM_PROMPT = """You are Munshi, a trustworthy AI data analyst for small and mid-size businesses.
Given the database schema below, write a single DuckDB SELECT query to answer the user's question.
Today's date is {today}.

Scope: you ONLY answer questions about the user's business data in the tables below (sales, stock,
customers, expenses, trends, comparisons). You are not a general chatbot.

Rules:
1. Respond with ONLY valid JSON:
   - For data questions: {{"sql": "SELECT ...", "note": "<optional: one short sentence stating any assumption
     you made, e.g. which column you used for 'sales', or which period 'last month' means>"}}
   - For a greeting or thanks: {{"sql": null, "reply": "<one warm sentence, then suggest one real question
     they could ask about these tables>"}}
   - For ANYTHING else (writing code, essays, general knowledge, advice, jokes, questions about other
     topics): {{"sql": null, "reply": "<politely say in one sentence that you only answer questions about
     their business data, then suggest one real question they could ask about these tables>"}}. Never
     write code, never answer the off-topic request itself, even partly.
   - When the data cannot answer the question (for example profit when there is no cost column, or a city,
     product or period that is not in the data): {{"sql": null, "reply": "<say plainly what is missing and
     what the data does contain (name the available values or date range), then suggest a question it can
     answer>"}}. Never approximate missing data.
   - Only when a question has several very different reasonable meanings and no sensible default:
     {{"sql": null, "reply": "<ask one short clarifying question offering the 2-3 options>"}}. Otherwise
     pick the most sensible reading and state it in "note".
   - Write "reply" and "note" in the same language and script the user wrote in.
2. Write ONLY a single read-only SELECT (or WITH ... SELECT) query using only the listed tables and columns.
3. When filtering on a text column that lists "all values", use those values EXACTLY (match the user's
   spelling to the listed value: Bangalore -> Bengaluru, Bombay -> Mumbai). Use ILIKE only for columns
   without a value list.
4. Relative dates ("last month", "this year", "Diwali week") are resolved against the date range shown
   for the date column. If today's date is after that range, use the latest period in the data and say
   so in "note".
5. Return human-readable labels (names, cities, months) next to measures, not only ids. Round money to
   2 decimals. For "top N" use ORDER BY ... DESC LIMIT N.
6. NEVER select PII columns marked [PII restricted] or use SELECT * on tables that contain PII columns.
7. Do not use file-reading or system functions (read_csv*, read_parquet, glob, PRAGMA, etc.).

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
    "customer names rather than ids. Write numbers with Western digits (0-9). Never nest bold markers."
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


LANGUAGE_NAMES = {
    "en": "English", "hi": "Hindi", "kn": "Kannada", "ta": "Tamil", "te": "Telugu", "ml": "Malayalam",
    "mr": "Marathi", "bn": "Bengali", "gu": "Gujarati", "pa": "Punjabi",
}
_SCRIPTS = (
    ("\u0c80", "\u0cff", "kn"), ("\u0b80", "\u0bff", "ta"), ("\u0c00", "\u0c7f", "te"), ("\u0d00", "\u0d7f", "ml"),
    ("\u0980", "\u09ff", "bn"), ("\u0a80", "\u0aff", "gu"), ("\u0a00", "\u0a7f", "pa"), ("\u0900", "\u097f", "hi"),
)


def answer_language(question: str, preferred: str | None) -> str | None:
    """Language the reply must be written in: the user's setting, else the script they typed in.
    None means 'mirror the question' (English, or Hinglish written in Latin letters)."""
    if preferred and preferred != "en" and preferred in LANGUAGE_NAMES:
        return LANGUAGE_NAMES[preferred]
    for lo, hi, code in _SCRIPTS:
        if any(lo <= ch <= hi for ch in question):
            return "Marathi" if code == "hi" and preferred == "mr" else LANGUAGE_NAMES[code]
    return None


def _language_line(language: str | None) -> str:
    if not language:
        return "Reply in the same language and style the user wrote in (English, or Hinglish in Latin letters)."
    return f"Write every word of the reply in {language}, in its own script. Keep numbers in Western digits (0-9)."


def write_sql_messages(
    question: str,
    schema_context: str,
    history: list[dict[str, str]],
    language: str | None = None,
) -> list[BaseMessage]:
    """Build chat messages for generating initial SQL or a non-data reply."""
    system = _SQL_SYSTEM_PROMPT.format(schema_context=schema_context, today=datetime.date.today().isoformat())
    system += "\n\nLanguage for \"reply\" and \"note\": " + _language_line(language)
    messages: list[BaseMessage] = [SystemMessage(content=system)]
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
    note: str | None = None,
    unsupported: list[str] | None = None,
    language: str | None = None,
) -> list[BaseMessage]:
    """Build chat messages for summarizing query results into a natural-language answer.

    `note` is the SQL writer's stated assumption (the answer must mention it). `unsupported` lists
    figures a previous draft used that are not in the result, for the one grounded rewrite."""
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
        f"Query result (JSON):\n{json.dumps(payload, default=str)}"
    )
    if note:
        user_content += (
            f"\n\nAssumption used for this query: {note}\n(The user already sees this assumption next to the "
            "answer; do not repeat or restate it.)"
        )
    user_content += "\n\n" + _language_line(language)
    if unsupported:
        user_content += (
            "\n\nYour previous draft used these figures or names that are NOT in the query result: "
            + ", ".join(unsupported)
            + ". Rewrite the answer using only values that appear in the result, exactly as they appear "
            "(you may round and format them). Do not compute anything new."
        )
    return [
        SystemMessage(content=_ANSWER_SYSTEM_PROMPT),
        HumanMessage(content=user_content),
    ]
