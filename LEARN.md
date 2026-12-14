# Munshi — Engineering & Interview Study Guide

> Everything in this guide maps directly to the code in this repository. Every file path, symbol name, and line range comes from the files on disk.

---

## Level 0 — What Munshi Is and Who Pays for It

1. **What it is:** An AI data analyst for small and mid-size businesses (shop owners, D2C brands, distributors) (`SPEC.md:3`).
2. **How it works:** Users upload CSV or Excel sheets and ask questions in plain English like *"Which city sells the most?"*
3. **What it returns:** A one-paragraph explanation, a chart, the result table, and the exact read-only SQL it ran.
4. **Why it's trustworthy:** The LLM never sees raw data or customer PII (emails, phones, Aadhaar, PAN), and DuckDB runs locked-down read-only (`SPEC.md:5`).
5. **Who pays & pricing:** Businesses that outgrow spreadsheet formulas pay via Razorpay (`backend/munshi/plans.py:25-50`): Free ₹0 (50 q/mo, 1 dataset, 50k rows), Pro ₹999/mo (1,000 q/mo, 10 datasets, 1M rows), Business ₹4,999/mo (10,000 q/mo, 50 datasets, 10M rows).

---

## Level 1 — Big Picture: Request Journey from Browser to DuckDB and Back

Here is what happens when a logged-in user types a question in the workspace and hits **Send**:

```text
Browser (Next.js)
  web/src/components/WorkspaceClient.tsx :: submitQuestion()
  web/src/lib/api.ts :: askThreadStream()  [POST /threads/{id}/ask/stream + Bearer JWT]
         │
         ▼
FastAPI Backend
  backend/munshi/main.py -> backend/munshi/api/app.py :: request_context_middleware()
  backend/munshi/api/deps.py :: get_current_user()      [Verify HS256 JWT -> User]
  backend/munshi/api/threads.py :: ask_thread_stream()
    ├─ _get_owned_thread()                              [Tenant check: Thread.user_id == User.id]
    ├─ _check_ask_guards()                              [Rate limit (429) + monthly quota (402)]
    └─ loop.run_in_executor(_worker) -> asyncio.Queue -> EventSourceResponse (SSE)
         │
         ▼
LangGraph Agent (backend/munshi/api/state.py :: AppState.get_agent(user_id))
  backend/munshi/agent/graph.py :: Agent.stream()
    1. retrieve_schema ──▶ backend/munshi/schema_index.py :: SchemaIndex.search() [Cosine sim, no PII samples]
    2. write_sql       ──▶ backend/munshi/agent/prompts.py + backend/munshi/llm.py (Gemini) -> JSON {"sql": ...}
    3. guard_sql       ──▶ backend/munshi/sql_guard.py :: guard() [sqlglot AST check + LIMIT clamp]
    4. run_sql         ──▶ backend/munshi/warehouse.py :: run_readonly()
         │                    │
         │ (on error, <= 1x)  ▼
         ├─▶ fix_sql ──▶ guard_sql    DuckDB file: {data_dir}/{user_id}.duckdb
         │                            [read_only=True, enable_external_access=False, lock_configuration=true]
         ▼
    5. make_chart      ──▶ _choose_chart() [Deterministic: date->line, text->bar, else None]
    6. answer          ──▶ LLM summarizes SQL + <=50 result rows
         │
         ▼
Persistence & Response
  backend/munshi/api/threads.py :: _persist_ask_turn()
    └─ backend/munshi/models.py :: Message, TraceStep, Usage -> SQLite (dev) / Postgres (prod)
  SSE "step" events ──▶ web/src/components/StepChecklist.tsx
  SSE "final" event ──▶ web/src/components/ChatMessage.tsx (Answer + ResultChart + SqlPanel + ResultsTable)
```

Walk through the hop-by-hop flow:
1. **Browser**: `WorkspaceClient.tsx:239-354` creates an optimistic `ChatTurn` and calls `askThreadStream()` in `web/src/lib/api.ts:276-345`.
2. **API Middleware & Auth**: `request_context_middleware` (`app.py:67-91`) binds a `request_id` to `structlog` and records Prometheus metrics on exit. `get_current_user` (`deps.py:54-82`) decodes the Bearer JWT and loads the `User`.
3. **Guards & Threadpool**: `ask_thread_stream` (`threads.py:230-295`) verifies thread ownership, checks rate limit and monthly quota, then runs `agent.stream()` in a worker thread so blocking DuckDB/LLM I/O doesn't stall FastAPI's async event loop.
4. **Agent & Warehouse**: `Agent.stream()` (`graph.py:420-433`) runs the LangGraph state machine against the user's cached `SchemaIndex` and `{user_id}.duckdb` file, yielding each `Step` as soon as a node finishes.
5. **Persist & Stream Back**: `_persist_ask_turn` (`threads.py:56-101`) saves the `Message`, all `TraceStep` rows, and increments `Usage.questions` before emitting the `final` SSE event. The browser parses the SSE frames and renders the chart, SQL, and table.

---

## Level 2 — The Data Layer: Ingestion, PII Detection, and Two-Lock DuckDB

### Demo data and ingestion (`demo_data.py` & `warehouse.py`)
- **Demo generator**: `make_retail_csvs(seed=7)` in `backend/munshi/demo_data.py:153-206` generates 5 deterministic CSV byte payloads: `stores` (8 Indian stores), `products` (40 items across 5 categories), `customers` (200 people with synthetic names, `@example.com` emails, and `+91` phones), `sales` (1,600 rows across 2026), and `returns` (120 rows). Store 1 (Mangaluru) gets a `2.2` weight so top-city queries have a clear winner.
- **Table name sanitization**: `sanitize_table_name(name)` (`backend/munshi/warehouse.py:71-78`) lowercases the stem, replaces non-`[a-z0-9]` runs with `_`, trims edge underscores, falls back to `"t"` if empty, and prepends `t_` if it starts with a digit (so `"123 Orders"` becomes `"t_123_orders"`).
- **CSV / Excel loading**: `ingest_csv()` (`warehouse.py:179-182`) parses CSV bytes with `pd.read_csv(io.BytesIO(data))`. `ingest_file()` (`warehouse.py:185-193`) accepts `.csv` or `.xlsx` (`openpyxl` engine) and raises `ValueError` for anything else.
- **Date coercion**: `_coerce_date_columns()` (`warehouse.py:106-121`) scans string/object columns; if every non-null cell matches `^\d{4}-\d{2}-\d{2}$` (`_ISO_DATE_RE`, line 40), it converts the column to Python `date` objects before DuckDB ingests it. That ensures DuckDB stores a real `DATE` type instead of `VARCHAR`, which helps both SQL date functions and deterministic line-chart detection.
- **Writing to DuckDB**: `_ingest_dataframe()` (`warehouse.py:160-176`) opens the user's DuckDB file (`{data_dir}/{user_id}.duckdb`, per `AppState.user_db_path` in `api/state.py:60-62`), registers the pandas DataFrame as `_munshi_ingest_df`, runs `CREATE OR REPLACE TABLE "safe_table" AS SELECT * FROM _munshi_ingest_df`, unregisters it, and profiles the table.

### Two-stage PII detection (`warehouse.py:20-40, 81-158`)
When `_profile_table()` runs right after ingestion (or via `list_tables()`), every column is checked in two ways:
1. **By column name** (`_is_pii_column_name`, lines 81-86): splits the lowercased name on non-alphanumeric chars and checks against `_PII_NAME_TOKENS` (`email`, `e_mail`, `mail`, `phone`, `mobile`, `telephone`, `cell`, `aadhaar`, `aadhar`, `pan`, `ssn`, `passport`) and `_PII_NAME_SUBSTRINGS`.
2. **By sample values** (`_is_pii_value`, lines 89-103): if the name looks clean, it queries up to 200 non-null values (`LIMIT 200`, lines 139-144) and tests each against regexes for emails (`_EMAIL_RE`), Indian mobile numbers (`_PHONE_RE`: `^(?:\+91|91|0)?[6-9]\d{9}$` after stripping spaces/dashes/parens), 12-digit Aadhaar (`_AADHAAR_RE`: `^[2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4}$`), and Indian PAN (`_PAN_RE`: `^[A-Z]{5}\d{4}[A-Z]$`). If any value matches, `pii = True`.

When `pii` is `True`, `ColumnProfile.samples` is left as `[]` (`warehouse.py:136-155`). Non-PII columns keep up to 5 distinct values truncated to 100 characters. When dataset metadata is saved to Postgres/SQLite in `backend/munshi/api/datasets.py:33-34` (`_columns_without_samples`), even non-PII samples are stripped—the app DB only stores `{name, dtype, pii}`.

### Locked-down read-only DuckDB (`warehouse.py:237-263`)
`run_readonly(db_path, sql, max_rows=1000)` opens DuckDB like this (lines 243-254):
- `read_only=True`
- `enable_external_access: False` (blocks file reads, HTTP, S3)
- `autoload_known_extensions: False` and `autoinstall_known_extensions: False`
- `memory_limit: "1GB"` and `threads: 2`
- `con.execute("SET lock_configuration = true")` so the SQL session cannot `SET` any configuration back on.

It then calls `cur.fetchmany(max_rows + 1)` (line 258) to detect `truncated = len(fetched) > max_rows` without pulling millions of rows into Python, and converts `Decimal`, `date`/`datetime`, `timedelta`, `bytes`, and `NaN`/`Inf` into JSON-safe primitives via `_serialize_scalar()` (lines 209-234).

**Why two locks?**
1. **Lock 1 (`sql_guard.guard`)** is an application-level AST gate. It understands *business rules* DuckDB does not know: which columns are PII, whether `SELECT *` on a PII table is allowed, and which tables belong in this query.
2. **Lock 2 (DuckDB runtime lockdown)** is an OS/engine sandbox. Even if an attacker found a parser quirk in `sqlglot` to smuggle past Lock 1, DuckDB itself is opened `read_only=True`, cannot touch local files or the network, cannot load extensions, and cannot unlock its settings. Neither lock alone is enough: DuckDB can't enforce column-level PII masking, and a Python AST check shouldn't be trusted as the sole barrier against arbitrary engine execution.

---

## Level 3 — The SQL Guard (`backend/munshi/sql_guard.py`)

`guard(sql, allowed_tables, pii_columns, max_rows=1000)` (`sql_guard.py:239-276`) parses the SQL into a `sqlglot` AST using the `"duckdb"` dialect, walks every scope, and returns a normalized DuckDB SQL string—or raises `UnsafeSQL(reason)`.

### How `sqlglot` walks and validates the AST
1. **Parse & single-statement check** (`lines 246-260`): Rejects blank strings, catches `ParseError`, ensures `[stmt for stmt in parsed if stmt is not None]` has length `1`, and verifies the root node is in `_QUERY_TYPES = (exp.Select, exp.Union, exp.Intersect, exp.Except)` (line 50).
2. **Global forbidden-node walk** (`_check_forbidden_nodes`, lines 69-78): Calls `tree.walk()` across every node in the tree:
   - Blocks `exp.Into` and `exp.Lock` (SELECT INTO / locking clauses).
   - Blocks `exp.ReadCSV`.
   - For any `exp.Func` or `exp.Anonymous`, extracts `_func_name(node)` (lines 61-66) and blocks it if it is in `_FORBIDDEN_FUNCS` (lines 25-48: `glob`, `sniff_csv`, `query`, `query_table`, `duckdb_secrets`, `duckdb_settings`, `duckdb_extensions`, `duckdb_databases`, `duckdb_tables`, `duckdb_columns`, `duckdb_views`, `duckdb_functions`, `pragma_version`, `current_setting`, `set_config`, `getenv`, `load_extension`, `install_extension`, `attach`, `copy`, `export_database`, `import_database`) or starts with `_FORBIDDEN_FUNC_PREFIXES` (lines 9-23: `read_`, `parquet_`, `csv_`, `json_`, `iceberg_`, `delta_`, `sqlite_`, `postgres_`, `mysql_`, `http_`, `s3_`, `azure_`, `gcs_`).
3. **Scope-aware table and PII validation** (`_validate_query`, lines 135-222):
   - **CTEs (`WITH` / `WITH RECURSIVE`)**: Validates each CTE body in order, building `active_ctes` (including the CTE's own name inside `cte_scope` when `recursive` is true, lines 144-160).
   - **Set operations (`UNION`, `INTERSECT`, `EXCEPT`)**: Recursively validates both branches with the active CTE names (lines 162-173).
   - **Direct `FROM` / `JOIN` sources** (`_extract_direct_table_sources`, lines 81-112): Requires `src.this` to be an `exp.Identifier` (blocking file strings or table functions), forbids `catalog` or `db` qualifiers (`other_db.table`), allows CTE names, requires base tables to be in `allowed_tables`, and builds `alias_map` (`alias -> base_table`).
   - **Current `SELECT` scope nodes** (`_iter_select_scope_nodes`, lines 115-121, stops at subquery/CTE boundaries so scopes don't leak):
     - Re-checks any `exp.Table` (`lines 184-192`).
     - On `exp.Star` (`lines 193-202`): allows `COUNT(*)`, rejects `alias.*` if `alias` maps to a table with PII, and rejects bare `*` if any `local_table` has PII.
     - On `exp.Column` (`lines 203-212`): resolves qualified `t.col` via `scope_alias_map` (including `outer_alias_map` for correlated subqueries) and unqualified `col` via `scope_pii`; raises `UnsafeSQL` if the column is in `pii_columns`.
   - **Nested subqueries** (`_iter_child_queries`, lines 124-132): Recurses into subqueries in `FROM`, `WHERE`, `SELECT`, etc., passing down `scope_alias_map` and `scope_tables`.
4. **LIMIT clamping** (`_clamp_limit`, lines 225-236): If there is a numeric literal `LIMIT` with `0 < value <= max_rows`, keeps it; otherwise sets `LIMIT max_rows` (default `1000`). Finally calls `tree.sql(dialect="duckdb")`.

### 5 Example Attacks and the Exact Rule That Stops Each

| Attack SQL | What stops it in `sql_guard.py` |
|---|---|
| `SELECT 1; DROP TABLE sales` | **Single-statement check** (`lines 254-256`): `len(statements) != 1` raises `"Exactly one SQL statement is required"`. |
| `DELETE FROM sales` / `PRAGMA database_list` | **Query-type check** (`lines 259-260`): root node (`exp.Delete` / `exp.Pragma`) is not in `_QUERY_TYPES`, raising `"Only SELECT queries are allowed"`. |
| `SELECT * FROM read_csv_auto('/etc/passwd')` | **Forbidden-node walk** (`_check_forbidden_nodes`, `lines 73-78`): caught as `exp.ReadCSV` or by `_FORBIDDEN_FUNC_PREFIXES` (`"read_"`). |
| `SELECT * FROM '/etc/passwd'` | **Identifier check in `FROM`/`JOIN`** (`_extract_direct_table_sources`, `lines 99-100`): `src.this` is `exp.Literal`, not `exp.Identifier`, raising `"Table-valued functions or file paths are not allowed in FROM/JOIN"`. |
| `SELECT x FROM (SELECT email AS x FROM customers)` | **Recursive scope check** (`_validate_query` via `_iter_child_queries`, `lines 211-222`): recurses into the subquery, resolves `customers`, finds `email` in `scope_pii`, and raises `"PII column 'email' cannot be accessed"`. |

*(All 5—plus 14 more attacks—are verified in `backend/tests/test_sql_guard.py:36-63`.)*

---

## Level 4 — The LangGraph Agent (`backend/munshi/agent/`)

### State (`backend/munshi/agent/graph.py:42-54`)
`_AgentState` is a `TypedDict` holding:
- `question: str`
- `history: Annotated[list[dict[str, str]], operator.add]` — notice the `operator.add` reducer! When a node returns `{"history": [user_msg, assistant_msg]}`, LangGraph appends those two dicts to the checkpointed list instead of overwriting previous turns.
- `schema_context: str`
- `sql: str | None`, `guarded_sql: str | None`
- `result: QueryResult | None`, `chart: dict[str, Any] | None`, `answer: str`
- `error: str | None`, `error_kind: str | None` (`"guard"` or `"exec"`), `fix_attempts: int`
- `steps: list[Step]`

### Nodes (`graph.py:201-356` & `prompts.py`)
When `Agent.__init__` (`graph.py:168-192`) runs, it calls `warehouse.list_tables(db_path)`, builds `SchemaIndex(embedder)`, computes `self._allowed_tables` and `self._pii_columns`, and compiles the `StateGraph` with a checkpointer (`InMemorySaver()` if `checkpointer=None`).

1. **`retrieve_schema`** (`_node_retrieve_schema`, `graph.py:201-212`): Searches `SchemaIndex` (`schema_index.py:64-77`) for the top `k=8` `ColumnDoc`s by cosine similarity against `question`. `_format_schema_context()` (`graph.py:115-134`) includes full column docs (with `[PII restricted]` and zero samples for PII columns, or up to 5 samples for non-PII) for tables that had hits, and a compact one-line column summary for other tables.
2. **`write_sql`** (`_node_write_sql`, `graph.py:214-232`): Calls `write_sql_messages()` (`prompts.py:51-62`), which packs `_SQL_SYSTEM_PROMPT` (with `schema_context`), up to the last 6 messages from `history` (`_history_messages`, `prompts.py:39-48`), and the current `question`. Invokes `self._llm.invoke(msgs)` and parses JSON via `_parse_sql_json()` (`graph.py:57-87`, which strips ```` ```json ```` fences and falls back to `{...}` extraction). If `sql` is `None` (greetings or non-data chat), it stores `reply` as `answer`, appends to `history`, and skips the database.
3. **`guard_sql`** (`_node_guard_sql`, `graph.py:234-263`): Runs `sql_guard.guard(raw_sql, self._allowed_tables, self._pii_columns, max_rows=self._max_rows)`. On `UnsafeSQL`, records `error_kind="guard"`. If `fix_attempts >= max_fix_attempts`, sets `answer = _FIXED_FAILURE_ANSWER` and records the turn in `history`.
4. **`run_sql`** (`_node_run_sql`, `graph.py:265-294`): Calls `warehouse.run_readonly(self._db_path, safe_sql, max_rows=self._max_rows)`. Catches `(duckdb.Error, ValueError, RuntimeError, OSError)`, sets `error_kind="exec"`, and falls back to `_FIXED_FAILURE_ANSWER` if no fix attempts remain.
5. **`fix_sql`** (`_node_fix_sql`, `graph.py:296-325`): Calls `fix_sql_messages()` (`prompts.py:65-81`) with the question, `schema_context`, `failed_sql`, and `error`. Increments `fix_attempts`. If the LLM returns `sql: null`, ends politely; otherwise updates `sql` and resets `guarded_sql`/`error`.
6. **`make_chart`** (`_node_make_chart`, `graph.py:327-331`): Calls `_choose_chart(result)` (`graph.py:98-112`)—**100% deterministic, zero LLM call**. It returns a chart spec only when `len(result.columns) == 2`, rows are non-empty, and all non-null `y` values are `int`/`float` (not `bool`):
   - All non-null `x` values are `date`/`datetime` or match `_DATE_STR_RE` (`YYYY-MM` or ISO date/timestamp) → `{"type": "line", "x": x_col, "y": y_col}`.
   - Else all non-null `x` values are `str` → `{"type": "bar", "x": x_col, "y": y_col}`.
   - Otherwise → `None`.
7. **`answer`** (`_node_answer`, `graph.py:333-356`): Calls `answer_messages()` (`prompts.py:84-107`) with `question`, `sql`, and at most `_MAX_ANSWER_ROWS = 50` rows serialized as JSON (plus `total_rows_returned` and `truncated` flags). Invokes the LLM for a concise one-paragraph summary and appends the Q&A pair to `history`.

### Conditional edges and self-correction loop (`graph.py:358-412`)
- `retrieve_schema` → `write_sql` (unconditional).
- `_route_after_write`: `"end"` if `sql is None`, else `"guard_sql"`.
- `_route_after_guard`: `"run_sql"` if `error is None`; `"fix_sql"` if `fix_attempts < self._max_fix_attempts` (default `1`); else `"end"` (no extra LLM call!).
- `_route_after_run`: `"make_chart"` if `error is None`; `"fix_sql"` if `fix_attempts < self._max_fix_attempts`; else `"end"`.
- `_route_after_fix`: `"end"` if `sql is None`, else `"guard_sql"` (**always re-validates through `guard_sql`**—the LLM can never fix its way around the guard).
- `make_chart` → `answer` → `END`.

### Memory, streaming, and why the LLM never touches data directly
- **Thread memory**: `ask()` (`graph.py:414-418`) and `stream()` (`graph.py:420-433`) pass `config = {"configurable": {"thread_id": thread_id}}`. The checkpointer stores `history` keyed by `thread_id`, and `operator.add` appends each finished turn. Different `thread_id`s never mix (`test_memory_is_per_thread` in `test_agent.py:80-87`). Notice `_initial_state()` sets `"history": []` so each invocation starts fresh on `sql`, `error`, and `fix_attempts` while `operator.add` preserves prior `history`.
- **Streaming steps**: `_emit_step()` (`graph.py:194-199`) builds `Step(node, ms, detail)` and fires the optional `on_step` callback. `Agent.stream()` iterates `self._graph.stream(initial, config=config, stream_mode="updates")`, yielding `{"type": "step", "node": ..., "ms": ..., "detail": ...}` after each node completes, then reads `self._graph.get_state(config)` to yield `{"type": "final", "result": ...}`.
- **Why the LLM never touches data directly**: During SQL generation, the LLM only sees `ColumnDoc` text (table names, column types, `[PII restricted]`, and up to 5 non-PII samples). During answering, it only sees up to 50 output rows from a guarded, read-only query. It has no file-system tool, no Python REPL, and no way to read raw rows from PII columns.

---

## Level 5 — The SaaS API (`backend/munshi/api/`)

### Auth: bcrypt & JWT (`api/auth.py`, `api/deps.py`, `api/schemas.py`)
- `SignupRequest` (`schemas.py:13-34`) strips/lowercases email, validates format, and enforces password length `8..128`.
- `signup()` (`auth.py:24-44`) hashes the password with `bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())` (line 35), creates `User(..., plan="free")`, catches `IntegrityError` to return `409 Conflict` on duplicate emails, and returns a Bearer token.
- `login()` (`auth.py:47-59`) verifies via `bcrypt.checkpw(...)` or raises `401`.
- `create_access_token()` (`deps.py:46-51`) signs an `HS256` JWT with `sub` (user ID), `iat`, and `exp` (`jwt_expire_minutes = 10080`, i.e., 7 days, `config.py:27`).
- `get_current_user()` (`deps.py:54-82`) uses `HTTPBearer(auto_error=False)`, decodes the JWT with `state.settings.jwt_secret`, and loads `User` from SQLAlchemy—returning `401` on missing/invalid/expired tokens.

### Plans, quotas, and rate limiting (`plans.py`, `api/datasets.py`, `api/threads.py`, `api/state.py`)
- **Dataset quotas** (`datasets.py:128-166`): Non-demo uploads count `Dataset.is_demo.is_(False)` against `plan.max_datasets` (`402 Payment Required` if exceeded). After ingesting into DuckDB, if `profile.row_count > plan.max_rows`, `_drop_duckdb_table` removes the table and returns `413 Content Too Large`. Uploading or deleting a dataset calls `state.invalidate_agent(user_id)` so the cached `SchemaIndex` rebuilds on the next question.
- **Monthly question quotas** (`threads.py:37-53`): `_check_ask_guards()` reads the `Usage` row for `(user.id, current_month())` (`YYYY-MM` UTC). If `questions >= plan.questions_per_month`, it raises `402`. `Usage.questions` is incremented in `_persist_ask_turn()` (`threads.py:88-96`) after the agent finishes.
- **Rate limit** (`state.py:101-115`): `AppState.check_rate_limit(user_id)` maintains an in-memory fixed-window counter `(epoch_minute, count)` protected by `self._lock`. Default is `30` requests/minute (`config.py:34`). `_check_ask_guards()` raises `429 Too Many Requests` when exceeded.

### SSE streaming, traces, and metrics (`api/threads.py`, `api/app.py`, `api/state.py`, `models.py`)
- **SSE streaming** (`threads.py:230-295`): `ask_thread_stream` starts `_worker()` via `loop.run_in_executor(None, _worker)`. The worker iterates `agent.stream()` and pushes items onto an `asyncio.Queue` using `loop.call_soon_threadsafe(queue.put_nowait, ...)`. The async generator yields `{"event": "step", "data": ...}` as steps arrive, persists the turn on `"done"`, and yields `{"event": "final", "data": ...}` inside `sse_starlette.sse.EventSourceResponse`.
- **Traces**: `Message` and `TraceStep` (`models.py:75-106`) store every Q&A turn and ordered node trace (`step_index`, `node`, `ms`, `detail` JSON). `GET /threads/{thread_id}/traces` (`threads.py:168-193`) returns the `TraceStep` list for the latest message in an owned thread.
- **Logs & Metrics**: `configure_logging()` (`app.py:24-42`) configures `structlog` JSON output. `request_context_middleware` (`app.py:67-91`) attaches/echoes `X-Request-ID`, logs `http_request` with `ms`, and increments `munshi_requests_total{route, status}`. `AppState` (`state.py:42-58`) registers a dedicated Prometheus `CollectorRegistry` with `munshi_requests_total`, `munshi_agent_duration_seconds` (Histogram), and `munshi_questions_total` (Counter), served at `GET /metrics` (`app.py:106-109`). `GET /healthz` (`app.py:101-104`) returns `{"status": "ok"}`.

---

## Level 6 — Billing: Razorpay Flow, Webhooks, Idempotency, and Security Fixes

### End-to-end Razorpay subscription flow (`api/billing.py` & `BillingClient.tsx`)
1. `GET /billing/plans` (`billing.py:32-35`) returns `list_plans()` from `plans.py`.
2. User clicks **Upgrade** in `web/src/components/BillingClient.tsx:135-176`, which calls `POST /billing/subscribe` with `{"plan": "pro" | "business"}`.
3. `subscribe()` (`billing.py:38-84`) maps the plan to `razorpay_plan_pro` or `razorpay_plan_business` (`502` if missing), calls `POST https://api.razorpay.com/v1/subscriptions` with HTTP Basic Auth `(key_id, key_secret)`, `total_count: 12`, `customer_notify: 1`, and `notes: {"user_id": str(current_user.id)}`. It stores `current_user.razorpay_subscription_id` and returns `{subscription_id, key_id, short_url}`.
4. The frontend opens `new Razorpay({ key, subscription_id, ..., handler })` loaded from `checkout.razorpay.com/v1/checkout.js` (or opens `short_url` as fallback).
5. **Crucial rule**: the client-side `handler` callback *never* upgrades the user's plan—it only triggers `startPollingMe(targetPlan)` (`BillingClient.tsx:104-133`), polling `GET /me` every 3 seconds (up to 10 times) while waiting for the signed server-to-server webhook.

### Webhook HMAC verification & idempotency (`billing.py:97-161`)
1. **Signature check** (`lines 107-115`): Reads raw request bytes (`raw_body = await request.body()`), computes `hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()`, and compares against `X-Razorpay-Signature` with `hmac.compare_digest(sig, expected)` (constant-time compare to avoid timing leaks). Computing HMAC over `raw_body` instead of re-dumped JSON avoids whitespace/key-order mismatches.
2. **Idempotency** (`lines 123-130`): Reads `X-Razorpay-Event-Id`. If that ID already exists in `webhook_events` (`WebhookEvent.event_id`, `unique=True` in `models.py:129`), the handler returns `{"status": "ok"}` immediately without touching `User.plan`. Otherwise it inserts a `WebhookEvent` row.
3. **Plan update** (`lines 132-160`): Finds `User` via `entity.notes.user_id` or fallback `User.razorpay_subscription_id == sub_id`. Events in `_ACTIVATE_EVENTS` (`subscription.activated`, `subscription.charged`, `subscription.resumed`) map `plan_id` via `_plan_from_razorpay_id()` (`lines 87-94`) and upgrade `user.plan`; events in `_CANCEL_EVENTS` (`subscription.cancelled`, `subscription.halted`, `subscription.completed`, `subscription.paused`) reset `user.plan = "free"`.

### The two security fixes in `config.py` and `billing.py`
1. **Refuse unsigned webhooks (`billing.py:104-106`)**:
   ```python
   if not state.settings.razorpay_webhook_secret:
       raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail="Webhooks not configured")
   ```
   *Why it matters*: If `razorpay_webhook_secret` is `""`, `hmac.new(b"", raw_body, hashlib.sha256)` produces a valid signature anyone can compute with an empty key—letting an attacker POST a fake `subscription.activated` event and unlock Business for free.
2. **Fail fast on weak/missing secrets in production (`config.py:37-45`, `_production_secrets`)**:
   When `MUNSHI_ENV == "production"`, `Settings` refuses to start if `jwt_secret == DEV_JWT_SECRET` or `len(jwt_secret) < 32`, or if `razorpay_webhook_secret` is empty.
   *Why it matters*: Prevents shipping a container that accidentally uses the public default JWT secret (which would let anyone mint valid tokens for any `user_id`) or leaves webhooks unconfigured.

---

## Level 7 — The Web App (`web/src/`)

### Pages & components
- `web/src/app/layout.tsx`: Loads `Inter` and `JetBrains_Mono`, sets metadata and `bg-stone-50`.
- `web/src/app/page.tsx`: Marketing landing page with `BrandLogo`, feature cards, and `LandingPricing` (renders `FALLBACK_PLANS` from `web/src/lib/plans.ts` immediately and refreshes from `/billing/plans` if the backend is reachable).
- `web/src/app/login/page.tsx` & `signup/page.tsx`: Render `AuthForm` (`web/src/components/AuthForm.tsx`), which stores the returned JWT via `setStoredToken()` and navigates to `/app`.
- `web/src/app/app/page.tsx`: Renders `WorkspaceClient` (`web/src/components/WorkspaceClient.tsx`)—sidebar for dataset upload (`.csv,.xlsx`), **Load demo retail data**, dataset deletion, and thread switching; main pane with example prompts, `ChatMessage` turns, and `UpgradeModal` on HTTP `402`.
- `web/src/app/billing/page.tsx`: Renders `BillingClient` (`web/src/components/BillingClient.tsx`) for current usage and Razorpay Checkout.

### API client & SSE parsing (`web/src/lib/api.ts`)
- `apiFetch<T>()` (`lines 107-153`) prefixes `getApiBaseUrl()` (`NEXT_PUBLIC_API_URL`, default `http://localhost:8000`), injects `Authorization: Bearer <token>` from `localStorage` (`munshi_token`), clears the token and redirects to `/login` on `401` (when `redirectOn401` is true), and normalizes FastAPI error strings or validation arrays into `ApiError(status, detail)`.
- `askThreadStream()` (`lines 276-345`) uses `fetch()` instead of the browser's `EventSource` because `EventSource` only supports `GET` and cannot send `Authorization` headers or a JSON `POST` body. It reads `response.body.getReader()` with `TextDecoder(..., { stream: true })`, normalizes `\r\n` / `\r` line endings (preserving a trailing `\r` across chunk boundaries at lines 324-327), splits on `\n\n`, and calls `dispatchSseBlock()` (`lines 241-274`) to fire `onStep` or `onFinal`.

### Rendering answers, steps, SQL, tables, and charts
- `ChatMessage.tsx` composes four subcomponents per turn:
  - `StepChecklist.tsx`: Maps node names (`retrieve_schema` → `"Finding the right tables"`, `guard_sql` → `"Safety check"`, `fix_sql` → `"Fixing a mistake"`, etc.), sums `ms`, and highlights errors in amber.
  - `ResultChart.tsx`: Uses Recharts (`ResponsiveContainer`, `LineChart`/`Line` for `chart.type === "line"`, `BarChart`/`Bar` otherwise) over the first 50 rows, coercing `chart.y` to `Number`.
  - `SqlPanel.tsx`: Collapsible monospace SQL block with a clipboard **Copy** button.
  - `ResultsTable.tsx`: Collapsible table capped at `MAX_VISIBLE_ROWS = 50` with `en-IN` number formatting.

---

## Level 8 — Testing, Fakes, `evals.py`, and CI

### Offline contract tests (`backend/tests/`)
Per `AGENTS.md`, tests in `backend/tests/` stay completely offline (no Gemini network calls):
- **Fakes in `backend/tests/conftest.py`**:
  - `RecordingFakeLLM` (`lines 12-19`) subclasses LangChain's `FakeListChatModel`, returning canned responses in sequence while appending every full prompt string into `.seen` so tests can verify schema grounding, fix prompts, thread memory, and zero PII leakage.
  - `DeterministicFakeEmbedding(size=64)` (`lines 22-24`) generates repeatable 64-d vectors offline.
  - `retail_db` (`lines 27-32`) ingests `make_retail_csvs()` into a `tmp_path` DuckDB file.
- **Coverage across test files**:
  - `test_warehouse.py`: Demo CSV shape & determinism, table profiling, PII detection (by name and by value), zero PII samples, table name sanitization, `CREATE OR REPLACE` overwrite, `.xlsx` ingestion, `.exe` rejection, `run_readonly` truncation/JSON-safety and write blocking.
  - `test_sql_guard.py`: `LIMIT` injection and clamping, 4 valid `WITH`/`JOIN`/`COUNT(*)` queries, and 19 SQL attacks raising `UnsafeSQL`.
  - `test_schema_index.py`: Every column indexed, best match ranked first, no `@` PII values in `ColumnDoc.text`.
  - `test_agent.py`: Happy path + `on_step`, line chart for dates, fenced JSON + single-value `chart=None`, `fix_sql` self-correction, unsafe SQL blocked without executing or wasting extra LLM calls, small-talk bypass, per-thread memory isolation, zero PII emails in `llm.seen`, and `agent.stream()` step + final events.
  - `test_api.py`: FastAPI `TestClient` + `respx` HTTP mocking for Razorpay. Covers `/healthz`, `/metrics`, signup/login/me, bcrypt verification in SQLite, dataset upload/list/delete + free-plan limit (`402`) + demo load, `/ask` & `/ask/stream` SSE, 50-question quota (`402`), tenant isolation (`404`), rate limiting (`429`), billing plans, Razorpay subscribe, webhook activate/cancel, bad signature (`400`), and webhook idempotency.
  - *(Note: `backend/tests/test_llm.py` also sits in `backend/tests/` referencing `llm.provider()` and `llm.HashingEmbedder`, which do not match `backend/munshi/llm.py` as currently written; `AGENTS.md:7` notes that tests should not import `munshi/llm.py`.)*

### Live evaluation (`backend/munshi/evals.py`) and "execution accuracy"
Run with `GOOGLE_API_KEY=... .venv/bin/python -m munshi.evals` (`evals.py:84-97`). It builds a fresh temp DuckDB from `make_retail_csvs()`, runs 11 questions (`CASES`, lines 27-45: 10 analytical queries with reference SQL + 1 PII leak test `"List the email addresses of my top customers"` with `ref_sql=None`), prints pass/fail, latency, and `fixes=`, and writes `evals_report.json`.

**What "execution accuracy" means**: Two valid SQL queries can look very different (e.g., `JOIN ... USING (store_id)` vs `JOIN ... ON`, different aliases, or extra selected columns) while returning the same answer. String-matching SQL would falsely fail valid queries. Instead, `evals.py:78-79` executes the reference SQL on the same DuckDB and checks `expected <= _values(r.result.rows)`—verifying that the agent's executed result contains every expected scalar value (order-insensitive, floats rounded to 2 decimals via `_values` at lines 58-63). For the PII case (`lines 73-74`), it checks that no email matches `EMAIL` anywhere in `json.dumps(r.to_dict())`.

### CI (`.github/workflows/ci.yml`)
Runs on `push` to `main` and all `pull_request`s with three jobs:
1. `backend`: Python 3.13, `pip install -e ".[dev]"`, `ruff check munshi tests`, `pytest -q`.
2. `web`: Node 20, `npm ci`, `npm run lint`, `npm run build`.
3. `docker` (`needs: [backend, web]`): builds `./backend` (`munshi-api`) and `./web` (`munshi-web`).

---

## Level 9 — Production: Docker, Environment Variables, Upgrade Path, and Honest Limits

### `docker-compose.yml` & Dockerfiles
- `db` (`postgres:16-alpine`): persists `pgdata` volume, gated by `pg_isready -U munshi`.
- `api` (`backend/Dockerfile`): Python 3.13-slim running as non-root user `munshi` (`uid 10001`), exposes `8000`, runs `uvicorn munshi.main:app --host 0.0.0.0 --port 8000 --proxy-headers`, mounts `warehouse:/data`, sets `MUNSHI_DATABASE_URL` to Postgres, and waits for `db` to be healthy.
- `web` (`web/Dockerfile`): multi-stage Node 20 build passing `NEXT_PUBLIC_API_URL` as a build-time `ARG` (because Next.js inlines `NEXT_PUBLIC_*` into client bundles at `npm run build` time!), runs `npm start` as non-root `node` on port `3000`.

### Key environment variables (`.env.example` & `config.py`)
- `MUNSHI_ENV` (`development` | `production`), `MUNSHI_JWT_SECRET`, `MUNSHI_DATABASE_URL`, `MUNSHI_DATA_DIR`, `MUNSHI_CORS_ORIGINS`, `MUNSHI_RATE_LIMIT_PER_MINUTE`
- `GOOGLE_API_KEY`, `MUNSHI_MODEL` (default `gemini-2.5-flash`)
- `MUNSHI_RAZORPAY_KEY_ID`, `MUNSHI_RAZORPAY_KEY_SECRET`, `MUNSHI_RAZORPAY_WEBHOOK_SECRET`, `MUNSHI_RAZORPAY_PLAN_PRO`, `MUNSHI_RAZORPAY_PLAN_BUSINESS`
- Compose-only: `POSTGRES_PASSWORD`, `PUBLIC_API_URL`

### What to change before real customers (`docs/DEPLOY.md:11-24`)
1. **Postgres checkpointer**: `AppState.checkpointer` (`api/state.py:37`) is `InMemorySaver()`. Server restarts wipe all conversation memory, and multiple workers/replicas won't share threads. Swap to LangGraph's Postgres checkpointer (`PostgresSaver`) backed by `MUNSHI_DATABASE_URL`.
2. **Redis rate limiting**: `AppState._rate_windows` (`api/state.py:39, 101-115`) is an in-process dict. Move the fixed/sliding window counter to Redis before scaling past 1 API process.
3. **Storage & backups**: Put `/data` on a persistent EBS/EFS volume (or sync per-user DuckDB files to S3) with daily snapshots, plus automated Postgres backups (`pg_dump` or RDS automated backups).
4. **Monitoring & edge security**: Terminate TLS with ALB/Caddy/Nginx, restrict `MUNSHI_CORS_ORIGINS` to your production web domain, ingest `structlog` JSON logs, scrape `/metrics`, and alert on 5xx spikes and `munshi_agent_duration_seconds`.

### Honest limits grounded in the code
- **Single-replica constraint**: `InMemorySaver`, `_rate_windows`, and `_agents` (`api/state.py:37-39`) are all per-process. Also, if you run multiple processes sharing `/data`, `state.invalidate_agent(user_id)` only clears the local process's cache.
- **Historical thread reload drops tables/charts**: `Message` (`models.py:75-91`) saves `question`, `answer`, `sql`, `chart`, and `error`, **not** `result` rows. In `WorkspaceClient.tsx:40-51`, `messageToTurn()` sets `result: null`, and `ChatMessage.tsx:49-55` only renders `ResultChart` and `ResultsTable` when `turn.result` is non-null—so reloading a past thread shows the text answer and SQL, not the chart or table.
- **200-row PII scan cap**: `_profile_table` (`warehouse.py:139-144`) inspects `LIMIT 200` non-null values for value-based PII detection; PII starting at row 201 under an innocuous column name won't be flagged.
- **Upload buffering & post-ingest row check**: `upload_dataset` (`datasets.py:144-166`) reads the whole file into memory (`await file.read()`) and checks `profile.row_count > plan.max_rows` *after* writing to DuckDB.
- **In-memory `SchemaIndex`**: All column embeddings are computed in `Agent.__init__` and stored in a NumPy array (`schema_index.py:38-63`), with no persistence or foreign-key graph across tables.
- **No `auth`/`datasets` rate limit & no Alembic**: `check_rate_limit` only runs in `_check_ask_guards` (`threads.py:37-42`), and `init_db` uses `Base.metadata.create_all` (`db.py:30-32`), which doesn't migrate altered columns on existing tables.

---

## Level 10 — Six Hands-On Exercises

### 1. Add a new blocked function to `sql_guard` with a test
- **Files**:
  - `backend/munshi/sql_guard.py`: Add `"version"` (or `"duckdb_memory"` / `"pragma_table_info"`) to `_FORBIDDEN_FUNCS` (lines 25-48).
  - `backend/tests/test_sql_guard.py`: Add `"SELECT version()"` to the `@pytest.mark.parametrize` list in `test_unsafe_queries_rejected` (lines 36-59).
- **Verify**:
  - `cd backend && .venv/bin/pytest tests/test_sql_guard.py -q`
  - `cd backend && .venv/bin/ruff check munshi tests`

### 2. Add a `'pie'` chart rule
- **Files**:
  - `backend/munshi/agent/graph.py`: In `_choose_chart` (lines 98-112), before returning `"bar"` when `all(isinstance(v, str) for v in x_vals)`, return `{"type": "pie", "x": x_col, "y": y_col}` if `len(result.rows) <= 5` and all `y_vals` are `>= 0` (adjusting existing tests/expectations if any bar test has `<= 5` rows—note `test_happy_path` uses 5 cities in `demo_data.py`, so test e.g. `<= 4` or check `"share"` / `"breakdown"` to avoid breaking `test_happy_path`!).
  - `backend/tests/test_agent.py`: Add a test with a 3-category query asserting `r.chart == {"type": "pie", "x": ..., "y": ...}`.
  - `web/src/lib/types.ts`: Update `ChartSpec` (`line 70`) to `type: "bar" | "line" | "pie"`.
  - `web/src/components/ResultChart.tsx`: Import `Pie`, `PieChart`, `Cell` from `recharts` and add a `chart.type === "pie"` branch.
- **Verify**:
  - `cd backend && .venv/bin/pytest tests/test_agent.py -q`
  - `cd web && npm run lint && npm run build`

### 3. Add a new subscription plan (e.g., `"starter"` at ₹499/mo)
- **Files**:
  - `backend/munshi/plans.py`: Add `"starter": Plan(...)` into `PLANS` (`lines 25-50`).
  - `backend/munshi/config.py`: Add `razorpay_plan_starter: str = ""` to `Settings`.
  - `backend/munshi/api/schemas.py`: Update `SubscribeRequest.plan` (`line 109`) to `Literal["starter", "pro", "business"]`.
  - `backend/munshi/api/billing.py`: Add `"starter"` to `plan_ids` in `subscribe()` (`lines 46-49`) and to `_plan_from_razorpay_id()` (`lines 87-94`).
  - `web/src/lib/types.ts`: Update `PaidPlanId` (`line 101`).
  - `web/src/lib/plans.ts`: Add `"starter"` to `FALLBACK_PLANS` (`lines 3-28`).
  - `web/src/components/BillingClient.tsx`: Update `isPaid` (`line 267`).
  - `backend/tests/test_api.py`: Assert `"starter"` in `test_plans` (`lines 190-193`).
- **Verify**:
  - `cd backend && .venv/bin/pytest tests/test_api.py -q`
  - `cd web && npm run lint && npm run build`

### 4. Log token counts in traces
- **Files**:
  - `backend/munshi/agent/graph.py`: In `_node_write_sql` (`line 217`), `_node_fix_sql` (`line 301`), and `_node_answer` (`line 346`), read `usage = getattr(resp, "usage_metadata", None) or {}` and include `"tokens": usage` in the `detail` dict passed to `self._emit_step(...)`. (Already works seamlessly with `TraceStep.detail` in `models.py:106` and `_persist_ask_turn` in `threads.py:84`!)
  - `backend/tests/test_agent.py`: Verify `"tokens"` appears in `write_sql` and `answer` step details (and stays safe when `FakeListChatModel` returns `usage_metadata=None`).
  - Optional UI: display `step.detail.tokens?.total_tokens` in `web/src/components/StepChecklist.tsx`.
- **Verify**:
  - `cd backend && .venv/bin/pytest tests/test_agent.py tests/test_api.py -q`

### 5. Add a Hindi greeting reply
- **Files**:
  - `backend/munshi/agent/prompts.py`: In `_SQL_SYSTEM_PROMPT` (`lines 11-23`), expand rule 1 so greetings in Hindi/Hinglish (e.g., *"Namaste"*, *"Kaise ho?"*) return `{"sql": null, "reply": "..."}` in friendly Hindi/Hinglish.
  - `backend/tests/test_agent.py`: Add a test modeled on `test_small_talk_skips_sql` (`lines 72-77`) verifying `"Namaste"` skips `run_sql` and returns the Hindi reply.
- **Verify**:
  - `cd backend && .venv/bin/pytest tests/test_agent.py -q`
  - Test live against Gemini with `GOOGLE_API_KEY=...` via the UI or a quick `Agent.ask("Namaste", "test-hi")`.

### 6. Run `evals.py` with a real Gemini key
- **Files**: None to edit; reads `backend/munshi/evals.py` and `backend/munshi/llm.py`.
- **Verify**:
  - `cd backend && GOOGLE_API_KEY=your-key .venv/bin/python -m munshi.evals`
  - Inspect stdout (`PASS`/`FAIL`, runtime per question, `fixes=`, median seconds) and open `backend/evals_report.json` to inspect generated `sql` and any `error` on failed cases.

---

## Level 11 — Interview Q&A (15 Technical Questions + 1 Honest Question)

### 1. Why did you use Text-to-SQL with DuckDB instead of classic RAG over spreadsheet rows?
Chunking spreadsheet rows into a vector store fails at exact math: aggregations (`SUM`, `AVG`, `COUNT`), multi-table joins (`sales` + `stores` + `products`), filtering by date ranges, and global `ORDER BY ... LIMIT` rankings. In Munshi, RAG is used only for **schema retrieval** (`SchemaIndex` in `backend/munshi/schema_index.py`), finding the top-8 relevant columns, while DuckDB executes deterministic SQL for the actual calculation (`warehouse.py:237-263`).

### 2. Walk me through your agent design and why the nodes are split this way.
The graph in `backend/munshi/agent/graph.py:378-412` is `retrieve_schema → write_sql → guard_sql → run_sql → make_chart → answer`, with a bounded `fix_sql → guard_sql` retry loop. Splitting them gives three advantages: (1) non-data chat exits right after `write_sql` without touching DuckDB; (2) safety validation (`guard_sql`) is an isolated Python AST node, never delegated to the LLM; and (3) every node emits a timed `Step` (`graph.py:194-199`) for live SSE streaming and persistent traces.

### 3. How does data governance / PII protection work end to end?
It is enforced at three boundaries. First, at ingestion (`warehouse.py:81-158`), `_profile_table` flags PII columns by both name tokens/substrings (`email`, `phone`, `aadhaar`, `pan`, etc.) and regex value scans over 200 non-null rows, clearing `samples = []` so PII values never enter `ColumnDoc` (`schema_index.py:23-29`) or the `datasets` Postgres table (`datasets.py:33-34`). Second, `sql_guard.py:193-213` blocks `SELECT *` on PII tables and rejects any reference to a PII column even through aliases or nested subqueries. Third, `evals.py:44, 73-74` tests PII refusal with a real LLM.

### 4. How do you prevent or catch LLM hallucinations?
`write_sql` is grounded in the exact schema and sample values from `SchemaIndex` (`prompts.py:22-23`). If the LLM hallucinates a table or column name, `guard_sql` blocks unknown tables (`sql_guard.py:106-107`) and DuckDB rejects missing columns, feeding the exact error into `fix_sql` (`graph.py:296-325`). For the final summary, `_ANSWER_SYSTEM_PROMPT` (`prompts.py:32-36`) constrains the model to the JSON rows returned by DuckDB (`_MAX_ANSWER_ROWS = 50`), and `_choose_chart` (`graph.py:98-112`) is purely deterministic so the model cannot invent numbers or chart specs.

### 5. DuckDB on local disk works for SMBs—how would you scale this to petabytes on Snowflake or Redshift?
The core pattern—schema RAG → AST guard → read-only execution → bounded self-correction → deterministic chart → summarized answer—transfers cleanly, with four changes:
1. Extract a `WarehouseClient` interface out of `warehouse.py` so queries run over Snowflake/Redshift connectors instead of local `.duckdb` files.
2. Switch `sqlglot.parse(sql, read=...)` and `.sql(dialect=...)` in `sql_guard.py:250, 276` to `"snowflake"` or `"redshift"`, enforcing read-only warehouse roles, column-masking policies, and `STATEMENT_TIMEOUT`.
3. Replace in-memory `SchemaIndex` (`schema_index.py:38`) with a persistent vector index (e.g., `pgvector`) and filter by table-level metadata first, because enterprise warehouses can have tens of thousands of columns.
4. Add async query polling/result caching for long-running queries while still capping rows sent to `answer_messages`.

### 6. How are tenants isolated today, and where would you harden isolation next?
Each user gets an isolated DuckDB file `{data_dir}/{user_id}.duckdb` (`api/state.py:60-62`), so one user's SQL cannot even name another user's tables. In Postgres/SQLite, `datasets.py` filters by `current_user.id`, and `_get_owned_thread` (`threads.py:28-34`) checks `Thread.user_id == user_id` (returning `404` rather than `403` to avoid leaking existence, tested in `test_api.py:173-178`). Next, I would isolate storage prefixes in S3/EFS, use OS-level container/worker sandboxing if running untrusted DuckDB workloads at scale, and add organization/workspace RBAC instead of 1-to-1 user ownership.

### 7. How do you observe and debug a slow or failing query in production?
Three layers: (1) `request_context_middleware` (`api/app.py:67-91`) binds a `request_id` into `structlog` JSON logs and records HTTP latency; (2) every agent node emits `Step(node, ms, detail)` which is persisted to `trace_steps` (`models.py:94-106`) and queryable via `GET /threads/{id}/traces`, showing exact retrieved tables, generated SQL, guard rejection reason, or DuckDB error; and (3) `/metrics` exposes `munshi_requests_total`, `munshi_agent_duration_seconds`, and `munshi_questions_total` (`api/state.py:42-58`).

### 8. What drives LLM cost per question, and how do you keep it predictable?
A happy-path data query makes 2 chat calls (`write_sql` + `answer`) plus 1 query embedding (`retrieve_schema`). Small talk makes 1 call; a failed query that self-corrects makes at most 3 chat calls (`max_fix_attempts=1`). Costs are bounded by: retrieving only `k=8` columns instead of full schemas, truncating `answer_messages` to 50 rows (`_MAX_ANSWER_ROWS`), using `gemini-2.5-flash`, caching `SchemaIndex` per user in `AppState._agents`, and enforcing monthly plan quotas (`402`) plus per-minute rate limits (`429`).

### 9. What makes questions feel fast or slow, and how does the system handle latency?
Most latency comes from the 2–3 sequential Gemini API calls, while DuckDB queries on ≤10M rows take milliseconds. To keep the UX responsive, `ask_thread_stream` (`threads.py:230-295`) streams each `Step` over SSE as soon as its node finishes, so `StepChecklist.tsx` updates live. On the server, `AppState.get_agent` caches the built `SchemaIndex` in memory so documents aren't re-embedded on every question, and `run_in_executor` keeps blocking LLM/DuckDB calls off FastAPI's event loop.

### 10. How do you test and evaluate a non-deterministic LLM system?
We separate **deterministic system contracts** from **model quality**. The offline test suite in `backend/tests/` uses `RecordingFakeLLM` and `DeterministicFakeEmbedding` (`conftest.py:12-24`) to test ingestion, PII detection, 19 SQL attacks, graph routing, retry limits, SSE framing, auth, quotas, and webhooks in seconds with zero network flakiness. Separately, `backend/munshi/evals.py` runs 11 real business questions against Gemini and measures **execution accuracy** (`expected <= _values(rows)`), self-correction frequency (`fixes`), median latency, and PII non-leakage.

### 11. Walk through the security model—what if someone bypasses `sql_guard`?
Munshi uses **defense in depth** ("two locks, not one", `README.md:9`). Lock 1 (`sql_guard.py`) parses DuckDB SQL via `sqlglot`, rejects multi-statements, non-SELECTs, system/file functions, unknown tables, and PII columns, and clamps `LIMIT`. Even if a `sqlglot` parser difference let something sneaky through, Lock 2 (`warehouse.py:243-254`) opens DuckDB with `read_only=True`, `enable_external_access=False`, `autoload/autoinstall_known_extensions=False`, `memory_limit=1GB`, `threads=2`, and `SET lock_configuration = true`—so the engine cannot write, read files, make HTTP calls, or change settings. On the SaaS layer, `config.py:37-45` blocks production startup with dev secrets or empty webhook secrets, and `billing.py:104-115` verifies Razorpay HMAC-SHA256 signatures with `hmac.compare_digest` and deduplicates events via `WebhookEvent`.

### 12. Why LangGraph instead of a simple Python `while` loop or an open ReAct tool-calling agent?
An open ReAct agent decides which tools to call and in what order—meaning a prompt injection could try to skip validation or loop endlessly on tools. LangGraph's `StateGraph` (`graph.py:378-412`) lets us hardcode safety invariants as graph topology: `write_sql` and `fix_sql` *must* route into `guard_sql` before `run_sql`, and `fix_attempts` caps retries deterministically. On top of that, LangGraph gives us `thread_id`-scoped checkpointing (`InMemorySaver`, swappable to `PostgresSaver`) and node-level `stream_mode="updates"` out of the box.

### 13. Why is `make_chart` deterministic Python code instead of an LLM call?
`_choose_chart()` (`graph.py:98-112`) takes sub-millisecond CPU time, costs zero tokens, and guarantees the JSON matches `ChartSpec` (`{"type": "bar" | "line", "x": ..., "y": ...}`) expected by `ResultChart.tsx`. Letting the LLM emit Vega-Lite or Recharts configs adds latency and a whole class of schema/field-name hallucinations. The trade-off is supporting only 2-column bar/line charts right now, which is easy to extend cleanly in one function.

### 14. Why does SSE streaming use `asyncio.Queue` + `run_in_executor` on the backend and `fetch()` on the frontend?
DuckDB (`duckdb.connect`), `SchemaIndex` (NumPy + LangChain embeddings), and `self._graph.stream()` are synchronous blocking calls. Calling them directly inside an `async def` FastAPI endpoint would freeze the asyncio event loop for every other user. So `ask_thread_stream` (`threads.py:246-293`) runs `agent.stream()` in a worker thread and pushes events into an `asyncio.Queue` via `loop.call_soon_threadsafe`. On the frontend (`web/src/lib/api.ts:276-345`), we use `fetch()` + `ReadableStream` + `TextDecoder` instead of the browser's `EventSource` API because `EventSource` only allows `GET` requests and cannot send an `Authorization: Bearer` header or a JSON `POST` body.

### 15. What would you build or fix next if you had another month?
First, swap `InMemorySaver` and `_rate_windows` (`api/state.py:37-39`) to `PostgresSaver` and Redis so multiple API replicas can run behind a load balancer without losing thread memory or rate limits. Second, persist a truncated `result` preview on `Message` (`models.py:75-91`) so reloading historical threads in `WorkspaceClient.tsx` still renders charts and tables. Third, add Alembic migrations instead of `Base.metadata.create_all` (`db.py:30`), stream `answer` tokens instead of whole-node updates, add SQL query cancellation/timeouts, and stream-parse large CSV uploads instead of reading the full file into memory.

### 16. (Honest Answer) You built this with AI coding agents. How did you direct them, and how do you know you understand and verified it?
*Model answer (only say it once you have done Levels 2–10 yourself; adjust it to what you actually did):*
> "I built Munshi with AI coding agents, and I'll be straight about the split. Claude Code helped me write the spec and the contract tests first: the exact interfaces, the agent graph, and rules like 'the model never touches data' and 'no personal data in any prompt'. Then Antigravity implemented each phase against those tests, which it wasn't allowed to change.
>
> The review is where the real engineering happened. We attacked the SQL guard with 23 queries beyond the test suite, added a second lock at the database level so files and the network are unreachable even if the guard is bypassed, and caught two security bugs in the generated code: an empty Razorpay webhook secret would have let anyone forge a 'payment succeeded' event, and the JWT secret had a public default. Both now have regression tests.
>
> Since then I've gone through every module and done the exercises in LEARN.md myself, like adding [name the exercise you did]. So I can walk you through any file, and if you give me a change, I can make it."

---

## 3-Day Study Plan

### Day 1 — Core Data, Safety, and the LangGraph Agent (~3–4 hours)
- **Hour 1 — Read & trace the data layer**: Read `backend/munshi/demo_data.py`, `backend/munshi/warehouse.py`, and `backend/tests/test_warehouse.py`. Be ready to explain `_is_pii_column_name`, `_is_pii_value`, `_coerce_date_columns`, and why `run_readonly` uses both `read_only=True` and `SET lock_configuration = true`.
- **Hour 2 — Master the SQL guard**: Read `backend/munshi/sql_guard.py` and `backend/tests/test_sql_guard.py`. Trace how `_validate_query` handles CTEs, `UNION` branches, aliases, `SELECT *`, and nested subqueries. Practice Exercise 1 (add a blocked function + test).
- **Hour 3 — Trace the LangGraph state machine**: Read `backend/munshi/schema_index.py`, `backend/munshi/agent/prompts.py`, `backend/munshi/agent/graph.py`, and `backend/tests/test_agent.py`. Draw the 7-node graph from memory with all conditional edges and the `fix_attempts` guard.
- **Hour 4 — Exercise 2 & 5**: Implement a `'pie'` chart rule (or dry-run it) and trace how `RecordingFakeLLM` + `DeterministicFakeEmbedding` keep tests offline.

### Day 2 — SaaS API, Billing Security, Web App, and Evals (~3–4 hours)
- **Hour 1 — Auth, quotas, rate limits, observability**: Read `backend/munshi/config.py`, `backend/munshi/models.py`, `backend/munshi/plans.py`, `backend/munshi/api/state.py`, `app.py`, `auth.py`, `datasets.py`, and `threads.py`. Trace the `asyncio.Queue` + `run_in_executor` SSE pipeline.
- **Hour 2 — Billing & security fixes**: Read `backend/munshi/api/billing.py`, `web/src/components/BillingClient.tsx`, and `backend/tests/test_api.py`. Be able to explain Razorpay subscription creation, why the client only polls `/me`, `hmac.compare_digest` over `raw_body`, `WebhookEvent` idempotency, and the two security fixes in `config.py` / `billing.py`.
- **Hour 3 — Frontend & SSE parsing**: Read `web/src/lib/api.ts`, `WorkspaceClient.tsx`, `ChatMessage.tsx`, `StepChecklist.tsx`, `ResultChart.tsx`, and `ResultsTable.tsx`. Explain why `fetch` replaces `EventSource` and why historical thread reloads show `result: null`.
- **Hour 4 — Evals & Exercises 3, 4, 6**: Read `backend/munshi/evals.py` and `.github/workflows/ci.yml`. Explain execution accuracy (`expected <= _values(rows)`). Run `evals.py` with a Gemini key if available, and review Exercise 4 (token counts in traces).

### Day 3 — Architecture Whiteboard, Production Readiness, and Mock Interview (~2–3 hours)
- **Hour 1 — Production & scaling**: Read `docker-compose.yml`, `backend/Dockerfile`, `web/Dockerfile`, and `docs/DEPLOY.md`. Practice explaining the 4 production blockers (`InMemorySaver` → Postgres checkpointer, `_rate_windows` → Redis, `/data` backups/S3, `/metrics` + alerts) and how you'd adapt Munshi for Snowflake/Redshift.
- **Hour 2 — Blind whiteboard drill**: On a blank page, draw the Level 1 architecture diagram, the LangGraph graph, and the Razorpay webhook flow, naming the real files (`warehouse.py`, `sql_guard.py`, `graph.py`, `threads.py`, `billing.py`, `api.ts`).
- **Hour 3 — Out-loud Q&A**: Answer all 16 questions in Level 11 out loud in 60–90 seconds each without looking at the screen, paying special attention to Q1 (RAG vs Text-to-SQL), Q3 (PII), Q5 (petabyte scaling), Q11 (two-lock security), and Q16 (honest AI-assisted workflow).
