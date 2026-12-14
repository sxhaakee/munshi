# Munshi: product and engineering spec

**Munshi** (Hindi/Urdu for the clerk who keeps a business's books) is an AI data analyst for small and mid-size businesses. A shop owner, D2C brand or distributor uploads sales, inventory or expense sheets (CSV/Excel) and asks questions in plain English: "Which city sold the most last month?", "Why did returns go up in March?" Munshi answers with the number, a chart, the SQL it ran, and a one-paragraph explanation.

Selling point: **trustworthy by design.** The model never touches data directly; every query is read-only, checked, limited, logged, and personal data (emails, phones, Aadhaar, PAN) is never shown or sent to the model.

## Plans (Razorpay subscriptions, INR)
| Plan | Price | Questions / month | Datasets | Rows per dataset |
|---|---|---|---|---|
| Free | ₹0 | 50 | 1 | 50,000 |
| Pro | ₹999 / month | 1,000 | 10 | 1,000,000 |
| Business | ₹4,999 / month | 10,000 | 50 | 10,000,000 |

## Architecture
```
Next.js web app  ──HTTPS/SSE──▶  FastAPI backend ──▶ LangGraph agent ──▶ Gemini (LLM + embeddings)
                                      │                    │
                                      │                    └─▶ DuckDB file per workspace (READ-ONLY at query time)
                                      ├─▶ Postgres (users, workspaces, datasets, threads, traces, usage, billing)
                                      └─▶ Razorpay (subscriptions + signed webhooks)
```

### Agent graph (LangGraph StateGraph)
`retrieve_schema → write_sql → guard_sql → run_sql → make_chart → answer`
- **retrieve_schema**: embeddings search over column docs (table, column, type, sample values; *no samples for PII columns*) picks the relevant schema for the prompt.
- **write_sql**: LLM returns JSON `{"sql": "..."}` or `{"sql": null, "reply": "..."}` for non-data chat. Gets the last turns of the thread (memory via LangGraph checkpointer keyed by thread_id).
- **guard_sql**: `sql_guard.guard()`: single SELECT only, allowed tables only, no file/system functions, no PII columns, LIMIT clamped.
- **run_sql**: DuckDB opened `read_only=True`.
- On guard or execution failure → **fix_sql** (LLM sees the error) → guard again. At most `max_fix_attempts` (default 1). Still failing → stop with an error and a fixed polite message; no extra LLM call.
- **make_chart**: deterministic, not LLM: 2 columns, first is date/timestamp → line; first is text → bar; else no chart.
- **answer**: LLM writes a short explanation from the question + (truncated) result rows.
- Every node emits a `Step(node, ms, detail)` to an optional `on_step` callback → persisted as a trace (observability), streamed to the UI over SSE.

## Phases
1. **Core** (this phase): `munshi/demo_data.py`, `munshi/warehouse.py`, `munshi/sql_guard.py`, `munshi/schema_index.py`, `munshi/agent/` (graph + prompts + types), `munshi/llm.py` (Gemini factory). Contract: `backend/tests/test_*.py`.
2. **SaaS API**: FastAPI app, JWT auth, workspaces, dataset upload, chat with SSE, traces, quotas, Razorpay subscriptions + webhook (HMAC-SHA256, idempotent), rate limiting, `/healthz`, `/metrics`.
3. **Web app**: Next.js 15 + TypeScript + Tailwind: landing + pricing, auth, datasets, chat (streamed steps, SQL panel, Recharts chart, table), billing with Razorpay Checkout.
4. **Ship**: Dockerfiles, docker-compose (postgres, backend, web), GitHub Actions CI, eval runner over the demo retail warehouse, README, ARCHITECTURE, DEPLOY (AWS + Render), LEARN.md.

## Public interfaces (Phase 1)
```python
# munshi/demo_data.py
make_retail_csvs(seed: int = 7) -> dict[str, bytes]   # keys: stores, products, sales, returns, customers

# munshi/warehouse.py
@dataclass ColumnProfile(name: str, dtype: str, pii: bool, samples: list[str])
@dataclass TableProfile(name: str, row_count: int, columns: list[ColumnProfile])
@dataclass QueryResult(columns: list[str], rows: list[list], truncated: bool)  # rows JSON-serialisable
sanitize_table_name(name: str) -> str
ingest_csv(db_path, table: str, data: bytes) -> TableProfile          # create or replace
ingest_file(db_path, table: str, filename: str, data: bytes) -> TableProfile   # .csv / .xlsx
list_tables(db_path) -> list[TableProfile]
run_readonly(db_path, sql: str, max_rows: int = 1000) -> QueryResult

# munshi/sql_guard.py
class UnsafeSQL(Exception): reason: str
guard(sql, allowed_tables: set[str], pii_columns: dict[str, set[str]], max_rows: int = 1000) -> str

# munshi/schema_index.py
@dataclass ColumnDoc(table: str, column: str, dtype: str, text: str)
class SchemaIndex: __init__(embedder); build(profiles); docs: list[ColumnDoc]; search(question, k=8) -> list[ColumnDoc]

# munshi/agent/__init__.py exports
Step(node: str, ms: float, detail: dict)
AgentResult(answer: str, sql: str | None, result: QueryResult | None, chart: dict | None,
            steps: list[Step], error: str | None).to_dict()
Agent(llm, embedder, db_path, checkpointer=None, max_rows=1000, max_fix_attempts=1, on_step=None)
  .ask(question, thread_id) -> AgentResult
  .stream(question, thread_id) -> Iterator[dict]   # {"type":"step",...}* then {"type":"final","result":{...}}
```
