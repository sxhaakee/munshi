# Munshi: ask your business data anything

**Munshi** (Hindi/Urdu for the clerk who keeps a business's books) is an AI data analyst for small and mid-size businesses. Upload a sales, inventory or expense sheet, ask a question in plain English, and get the number, a chart, the exact SQL that produced it, and a short explanation. Your customers' personal data is never shown to the AI.

![Chat with streamed agent steps, answer and chart](docs/screenshots/chat-bar.jpg)

## Why it's trustworthy
- **The model never touches your data.** A LangGraph agent writes SQL; a guard (sqlglot) only lets through a single read-only `SELECT` over your own tables. Writes, file access, system functions and personal-data columns are rejected.
- **Two locks, not one.** Even if the guard were bypassed, the DuckDB connection is read-only, cannot reach files or the network, and cannot change its own settings.
- **PII stays out of prompts.** Emails, phone numbers, Aadhaar and PAN columns are detected on upload (by name and by value), never sampled, and can't be selected.
- **Every step is visible.** The UI streams each agent step (find tables → write SQL → safety check → run → fix → chart → answer) with timings; every step is stored as a trace.
- **It fixes its own mistakes.** A failed query is sent back to the model with the database error, once, before it gives up politely.

![Self-correcting query and line chart](docs/screenshots/self-correct-line.jpg)

## Stack
| Layer | Tech |
|---|---|
| Agent | LangGraph `StateGraph`, LangChain, Gemini (`gemini-2.5-flash`, `gemini-embedding-001`), thread memory via checkpointer |
| Retrieval | Embedding search over column docs (schema RAG) |
| Warehouse | DuckDB file per workspace, CSV/Excel ingestion with pandas |
| Safety | sqlglot AST guard, locked-down read-only connection, PII detection |
| API | FastAPI, SQLAlchemy 2 (SQLite dev / Postgres prod), JWT + bcrypt, SSE streaming, Prometheus metrics, structlog |
| Billing | Razorpay Subscriptions + HMAC-verified, idempotent webhooks |
| Web | Next.js 16, React 19, TypeScript, Tailwind v4, Recharts |
| Ship | Docker, docker-compose (Postgres + API + web), GitHub Actions CI |

## Plans
Free ₹0 (50 questions/month, 1 dataset) · Pro ₹999/month (1,000 questions, 10 datasets) · Business ₹4,999/month (10,000 questions, 50 datasets).

## Run it locally
```bash
# backend
cd backend
python3.13 -m venv .venv && .venv/bin/pip install -e ".[dev]"
export GOOGLE_API_KEY=your-gemini-key            # https://aistudio.google.com/apikey
.venv/bin/uvicorn munshi.main:app --reload --port 8000

# web (new terminal)
cd web && npm install && npm run dev               # http://localhost:3000
```
Sign up, click **Load demo retail data**, and ask "Which city sells the most?".

Full stack with Postgres: `cp .env.example .env`, fill it in, then `docker compose up --build`.

## Quality
```bash
cd backend && .venv/bin/pytest -q          # 68 offline tests (fake LLM + fake embeddings)
cd backend && .venv/bin/ruff check munshi tests
cd backend && GOOGLE_API_KEY=... .venv/bin/python -m munshi.evals   # live accuracy on 11 business questions
cd web && npm run lint && npm run build
```
The test suite covers ingestion and PII detection, 19 SQL attacks the guard must block, schema search, the agent's happy path / self-correction / refusal / memory isolation / "no PII in any prompt", and the API: auth, quotas, tenant isolation, rate limits, SSE, Razorpay subscribe and webhook signature, replay protection.

## Docs
- [SPEC.md](SPEC.md): product and interfaces
- [docs/DEPLOY.md](docs/DEPLOY.md): Razorpay setup, going live, AWS and Render
- [LEARN.md](LEARN.md): how every part works, exercises, interview Q&A
