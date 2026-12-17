# Munshi (मुंशी): the AI munshi that never makes up a number

Munshi (Hindi/Urdu for a business bookkeeper) turns messy spreadsheets, bill photos, and Google Sheets into code-checked rupee figures and charts for Indian small businesses.

Live: [https://munshi.shop](https://munshi.shop) · Product review: [docs/PRODUCT-REVIEW.md](docs/PRODUCT-REVIEW.md) · Launch kit: [marketing/LAUNCH-KIT.md](marketing/LAUNCH-KIT.md) · Made in India by [Mohammed Shakeeb](https://shakeebportfolio.vercel.app)

![Munshi landing page: Munshi ji at his ledger in a kirana shop](docs/screenshots/hero.jpg)

## Product brief

Every number in a Munshi answer is checked by code against your actual data before you see it, and if it cannot be verified, Munshi shows the raw rows instead.
Built for Indian shop data, it handles Hinglish headers, bill photos, and 10 Indian languages while keeping customer phone numbers hidden from the AI.

### What it does for a shop owner

- **Upload CSV or Excel (up to 20 MB):** Automatically cleans Indian day-first dates (`14/11/2026`), `₹`/`Rs`/commas/`(500)` amounts, and Hinglish headers (`Tarikh`, `Saman`, `Rakam`, `Grahak`).
- **Photo of a bill or register:** Read paper bills directly from the `"+"` menu inside the question box.
- **Google Sheet link:** Import public Google Sheets for free, with sharing instructions if a sheet is private.
- **Ask by text or voice in 10 Indian languages:** English, हिन्दी, ಕನ್ನಡ, தமிழ், తెలుగు, മലയാളം, मराठी, বাংলা, ગુજરાતી, and ਪੰਜਾਬੀ.
- **First look after upload:** Shows row count, date range, total in Indian rupee format, what the cleaner read, and 3 suggested questions from your columns — with no AI involved.
- **Answers with ₹ figure and chart:** Shows Munshi ji's avatar, a single `"How I read your question"` line, the ₹ figure, and a chart with ₹ and lakh/crore labels; SQL stays collapsed behind `"How Munshi calculated this"` for CAs.
- **Every figure code-checked:** Code verifies every rupee number against the query result and falls back to raw rows if verification fails.
- **Copy, CSV, and feedback:** Copy answers, download Excel-ready CSVs (preserving `₹` and Indic text), and rate answers with 👍/👎 buttons sent to `/admin`.
- **Installable phone app (PWA):** Installs with Munshi ji's face icon via one-tap install on Android/desktop or `Share → Add to Home Screen` on iPhone, with `Ask`/`Upload` shortcuts and an offline page.

![A checked answer: top 5 items with every figure verified, a ₹ chart, copy, CSV, feedback and follow-ups](docs/screenshots/answer.jpg)

*On a phone, in Kannada: First look after an upload, the answer with its chart and follow-ups, and a friendly error when a photo isn't a bill.*

![Munshi on a phone in Kannada, and an error shown above the question box](docs/screenshots/phone.jpg)

### Tested end to end

| Check | Result | Notes |
|---|---|---|
| Real-world messy kirana CSV (240 rows, Sep–Nov 2026) | **9/10** first run | 1 failure (`"and September?"` follow-up) and 3 other affected cases passed on re-test after fixes |
| Live business evals | **18/18** pass | Checked against independent calculations |
| Backend automated tests | **111** pass | Offline test suite |
| Answer time | **2–15 s** | Runs on free models; slow end happens when rate limits switch models |

### How it compares

*Competitor pricing and limits reflect December 2026 web research in [docs/PRODUCT-REVIEW.md](docs/PRODUCT-REVIEW.md).*

| Tool | Free to use | Indian languages | Checks every number | Customer data hidden from AI | Price |
|---|---|---|---|---|---|
| **Munshi** | Yes (free during early access) | 10 Indian languages (UI + answers + voice) | Yes (code-checked; raw rows fallback) | Yes (PII columns hidden; read-only queries) | Free during early access (₹999/month Pro planned; billing off) |
| **ChatGPT (Free)** | Yes (~3 file uploads/day) | General chat; not built for messy Indian sheets | No (runs code without number verification) | No (pasting a sheet sends customer phone numbers to the AI) | Free tier (~3 uploads/day) |
| **Julius AI** | Small trial (~15 messages/month or daily credits) | English-first | Not offered as a code-checked verifier | Not a stated feature | ~$20–45/month |
| **Gemini in Sheets** | No (free Google accounts can't use it) | Not built as a 10-language shop UI | Not offered as a code-checked verifier | Processed inside paid Google AI/Workspace | Paid Workspace or Google AI plans |
| **Copilot in Excel** | No (excluded from free Excel web/mobile) | Not built as a 10-language shop UI | Not offered as a code-checked verifier | Requires Microsoft 365 account | Microsoft 365 Personal (~₹689/month in India) |
| **Tally / Vyapar AI** | No (tied to their software or aimed at CAs) | Tied to their accounting workflows | Tied to their own ledgers | Tied to their software | Tied to accounting software / CA add-ons |

### Security

File uploads are capped at 20 MB, and `/docs`, `/openapi.json`, and `/metrics` are turned off in production. Logins use bcrypt password hashing and per-email rate limits, and resetting a password revokes existing sessions. API and web responses set `nosniff`, no-framing, HSTS, and referrer headers, restrict mic and camera access to Munshi, and never render raw HTML in Markdown. Queries run through a read-only SQL guard against per-user DuckDB files, customer PII columns stay hidden from the AI (with phone-number requests refused), and Google Sheets import contacts only Google hosts without bypassing private sheets.

### Honest limits

- **2–15 s answer time:** Answers run on free-tier models, so rate limits can trigger model switches and slower responses.
- **Billing is not live:** Razorpay checkout and paid upgrades are turned off; Munshi is free during early access.
- **Landing page is mostly English:** The signed-in workspace works in 10 languages, while the public landing page is still mostly English with Hindi touches.

---

## How it works (technical)


### Why it's trustworthy

- **The model never touches your data.** A LangGraph agent writes SQL; a guard (`sqlglot`) only lets through a single read-only `SELECT` over your own tables. Writes, file access, system functions, and personal-data columns are rejected.
- **Two locks, not one.** Even if the guard were bypassed, the DuckDB connection is `read_only`, cannot reach files or the network, and cannot change its own settings.
- **PII stays out of prompts.** Emails, phone numbers, Aadhaar, and PAN columns are detected on upload (by name and by value), never sampled, and can't be selected.
- **Verify step.** Code checks every figure in the answer against the query result; if verification fails, it repairs once and otherwise falls back to showing the raw rows.
- **Every step is visible.** The UI streams each agent step (find tables → write SQL → safety check → run → fix → chart → answer) with timings, folded into one clean progress line; every step is stored as a trace.
- **Self-correction.** A failed query is sent back to the model with the database error before giving a polite refusal.

### Newer platform pieces

- **Upload cleaning:** Parses day-first `dd/mm/yyyy` dates, strips `₹`/`Rs`/commas/`(500)` formatting, renames Hinglish headers, and explains what it read in `"First look"`.
- **i18n:** Static UI shipped in 10 locales; answer language follows the user's language setting, or falls back to script detection when unset.
- **PWA:** Web app manifest with Munshi ji's face icon, `Ask` and `Upload` shortcuts, install prompt/iOS guide, and offline fallback page.
- **Google Sheets import:** Imports sheets directly from Google hosts only and shows sharing instructions for private sheets.
- **Model fallbacks & free-tier hosting:** Uses Groq model fallbacks when free-tier rate limits trigger, and mirrors data to Supabase Storage for free hosting.

![First look after uploading a messy kirana sheet: dates and ₹ amounts read correctly, with suggested questions](docs/screenshots/first-look.jpg)

### Stack

| Layer | Tech |
|---|---|
| Agent | LangGraph `StateGraph`, LangChain, Gemini (`gemini-2.5-flash`, `gemini-embedding-001`), Groq model fallbacks, thread memory via checkpointer |
| Retrieval | Embedding search over column docs (schema RAG) |
| Warehouse | DuckDB file per workspace, CSV/Excel/Google Sheets ingestion with pandas, Supabase Storage mirror |
| Safety | `sqlglot` AST guard, locked-down read-only connection, PII detection, code-based number verification |
| API | FastAPI, SQLAlchemy 2 (SQLite dev / Postgres prod), JWT + bcrypt, SSE streaming, Prometheus metrics, structlog |
| Billing | Razorpay Subscriptions + HMAC-verified, idempotent webhooks (turned off during early access) |
| Web | Next.js 16, React 19, TypeScript, Tailwind v4, Recharts, 10-locale i18n, PWA |
| Ship | Docker, docker-compose (Postgres + API + web), GitHub Actions CI |

### Plans

Free during early access (Razorpay billing is off). Planned tiers: Free ₹0 (50 questions/month, 1 dataset) · Pro ₹999/month (1,000 questions, 10 datasets) · Business ₹4,999/month (10,000 questions, 50 datasets).

### Run it locally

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

### Quality

```bash
cd backend && .venv/bin/pytest -q          # 111 offline tests (fake LLM + fake embeddings)
cd backend && .venv/bin/ruff check munshi tests
cd backend && GROQ_API_KEY=... .venv/bin/python -m munshi.evals   # live accuracy on 18 business questions
cd web && npm run lint && npm run build
```

The test suite covers ingestion and PII detection, 19 SQL attacks the guard must block, schema search, the agent's happy path / self-correction / refusal / memory isolation / "no PII in any prompt", and the API: auth, quotas, tenant isolation, rate limits, SSE, Razorpay subscribe and webhook signature, and replay protection.

### Docs

- [SPEC.md](SPEC.md): product and interfaces
- [docs/DEPLOY.md](docs/DEPLOY.md): Razorpay setup, going live, AWS and Render
- [LEARN.md](LEARN.md): how every part works, exercises, interview Q&A

## Key decisions

- **Code-based verification instead of an LLM judge** — deterministic code checks every rupee figure against the query result (with repair and raw-row fallback) so the model cannot make up numbers.
- **DuckDB file per user** — keeps every shop's spreadsheets isolated in its own file without a shared warehouse server.
- **Read-only SQL guard plus locked-down DuckDB connection** — enforces a single `SELECT` over the user's tables and blocks writes, file access, and setting changes at two layers.
- **PII hidden at the schema level** — phone, email, Aadhaar, and PAN columns are detected on upload, excluded from prompts, and refused when asked for.
- **SQL collapsed by default, one tap away** — shop owners see the plain-language reading, ₹ figure, and chart first, while CAs can expand `"How Munshi calculated this"` anytime.
- **Deterministic "First look" on upload** — shows row count, date range, total, cleaning summary, and 3 suggested questions immediately with no AI call.
- **Translated UI shipped statically across 10 locales** — avoids runtime UI translation while routing answer language from user settings or script detection.
- **Free-tier stack for early access** — Groq model fallbacks, free Google Sheets import, and Supabase Storage mirroring keep hosting free while billing stays off.
