# Deploying Munshi to munshi.shop for free

| Piece | Where | Free tier |
|---|---|---|
| Website (`web/`) | **Vercel** Hobby | fine until you start charging customers (then Pro, $20/mo) |
| API (`backend/`) | **Render** free web service (`render.yaml`) | 750 h/month = one service 24/7; no disk |
| App database | **Supabase** Postgres | 500 MB; pauses after 7 idle days |
| Customer DuckDB files | **Supabase** Storage (private bucket `warehouses`) | 1 GB |
| Keep-alive | **GitHub Actions** (`.github/workflows/keepalive.yml`) | free on public repos |

How the free pieces fit: Render's free instance has no disk and sleeps after 15 idle minutes. Munshi keeps
each customer's DuckDB file in `/tmp/munshi` while running, uploads it to Supabase Storage after every
upload/demo-load/delete, and downloads it again the first time it is needed after a restart. The keep-alive
workflow calls `https://api.munshi.shop/readyz` every 5 minutes, which keeps Render awake and runs a
`SELECT 1` so Supabase never pauses.

## 0. Supabase (5 minutes)
1. **Rotate the secret key first** (it was pasted into a chat): Project Settings → API Keys → secret key →
   create a new one, delete the old. Keep the new `sb_secret_…` for step 1. Never put it in the website.
2. **Database URI**: dashboard → **Connect** → **Session pooler** → copy the URI, e.g.
   `postgresql://postgres.<ref>:[YOUR-PASSWORD]@aws-0-<region>.pooler.supabase.com:5432/postgres`.
   Use the Session pooler (port 5432), not the direct host: Render has no IPv6 and the direct host is
   IPv6-only. Put your database password in place of `[YOUR-PASSWORD]` (reset it on that page if needed).
3. Storage needs no setup: the API creates the private `warehouses` bucket on first use.

## 1. API on Render (10 minutes)
1. dashboard.render.com → sign in with GitHub → **New → Blueprint** → pick `sxhaakee/munshi`, branch `main`.
2. Fill the values it asks for:
   - `MUNSHI_DATABASE_URL`: the Session pooler URI from step 0.
   - `SUPABASE_URL`: `https://ijgwfitqgklqudknxeyw.supabase.co`
   - `SUPABASE_SECRET_KEY`: the new `sb_secret_…` key.
   - `GROQ_API_KEY`: your (rotated) Groq key. `GOOGLE_API_KEY`: optional, leave blank.
   `MUNSHI_JWT_SECRET` is generated for you.
3. **Apply**. When it's live, `https://munshi-api.onrender.com/readyz` returns `{"status":"ok"}`.
4. `munshi-api` → Settings → **Custom Domains** → add `api.munshi.shop`. Note the target it shows.

## 2. Website on Vercel (5 minutes)
1. vercel.com → sign in with GitHub → **Add New → Project** → import `sxhaakee/munshi`.
2. **Root Directory**: `web` (framework is detected as Next.js; keep the default build command).
3. Environment variable: `NEXT_PUBLIC_API_URL` = `https://api.munshi.shop` → **Deploy**.
4. Project → Settings → **Domains** → add `munshi.shop` and `www.munshi.shop` (redirect www to the apex).

## 3. DNS at your domain registrar
Delete any parking/old A, AAAA or CNAME records for `@`, `www` and `api`, then add:

| Type | Name | Value |
|---|---|---|
| A | `@` | `76.76.21.21` (Vercel; use whatever Vercel's Domains page shows) |
| CNAME | `www` | `cname.vercel-dns.com` (or the value Vercel shows) |
| CNAME | `api` | `munshi-api.onrender.com` |

DNS takes minutes to a few hours. Vercel and Render issue HTTPS certificates by themselves once they see it.

## 4. Keep-alive
Nothing to do. The API keeps itself awake: `backend/munshi/keepalive.py` requests its own public `/readyz`
every 10 minutes (`MUNSHI_KEEPALIVE_URL`, falling back to Render's `RENDER_EXTERNAL_URL`). The request goes
out through Render's proxy, so it counts as activity, and `/readyz` runs `SELECT 1`, so Supabase doesn't pause.
One free service running all month uses about 744 of Render's 750 free instance hours.

`.github/workflows/keepalive.yml` is only a backup. GitHub throttles scheduled workflows, so its
"every 5 minutes" cron really runs every few hours; it still wakes the API after a crash. If the repo gets
no commits for 60 days GitHub disables it; click **Enable workflow** in the Actions tab.

## 5. Check it end to end
Open https://munshi.shop → sign up → load the demo data → ask "which city sold the most?". Then in Render
click **Manual Deploy → Restart service**, sign in again and ask once more: the answer still works, which
proves the warehouse came back from Supabase Storage.

## 5a. AI models (all free tiers)
- `GROQ_API_KEY` (required): answers (gpt-oss-120b, falling back to qwen3.8-27b and gpt-oss-20b when one
  model hits its per-minute limit), photo-to-table (qwen3.8-27b vision) and voice questions
  (whisper-large-v3-turbo).
- `GOOGLE_API_KEY` (optional, free from aistudio.google.com → Get API key): a second provider for answers
  and photo reading when Groq is busy, plus better schema search. Recommended once you have real users.

## 5b. Password reset emails (Resend, free 3,000/month)
1. Sign up at resend.com → **Domains → Add domain** → `munshi.shop`, region closest to you.
2. Resend shows 3–4 DNS records (an MX and TXT on `send.munshi.shop`, a DKIM TXT on `resend._domainkey`).
   Add exactly those at GoDaddy → DNS. They live on subdomains, so your GoDaddy mailbox (MX on `@`) keeps
   working. Click **Verify** in Resend.
3. Resend → **API Keys → Create** (sending access) → copy `re_…`.
4. Render → your API service → Environment: `RESEND_API_KEY=re_…`, `MUNSHI_APP_URL=https://munshi.shop`,
   `MUNSHI_EMAIL_FROM=Munshi <hello@munshi.shop>` → Save and deploy.
5. Test: munshi.shop/login → Forgot password? → your Gmail. Until the key is set, the API logs
   "no email provider configured" and nothing is sent.
Alternative without a domain: Gmail SMTP with an app password (`MUNSHI_SMTP_HOST=smtp.gmail.com`,
`MUNSHI_SMTP_USER`, `MUNSHI_SMTP_PASSWORD`, `MUNSHI_EMAIL_FROM` = that Gmail address); fine for low volume.

## 6. Razorpay (when you're ready to take payments)
1. Dashboard → API Keys (start in **Test mode**) → `MUNSHI_RAZORPAY_KEY_ID` / `MUNSHI_RAZORPAY_KEY_SECRET`.
2. Subscriptions → Plans: Munshi Pro ₹999/month and Munshi Business ₹4,999/month → their `plan_…` ids.
3. Webhooks → `https://api.munshi.shop/billing/webhook`, a strong secret → `MUNSHI_RAZORPAY_WEBHOOK_SECRET`,
   events `subscription.*`.
4. Put the values in Render → `munshi-api` → Environment → Save (it redeploys).
5. Going live needs Razorpay KYC and website checks: they require Terms, Privacy, Refund/Cancellation and Contact
   pages on munshi.shop.

---

# Deploying Munshi and taking payments

## 1. Razorpay (start in Test Mode)
1. Dashboard → **Settings → API Keys** → generate a test key. Put them in `.env`:
   `MUNSHI_RAZORPAY_KEY_ID=rzp_test_…`, `MUNSHI_RAZORPAY_KEY_SECRET=…`
2. Dashboard → **Subscriptions → Plans** → create two monthly plans: *Munshi Pro* ₹999 and *Munshi Business* ₹4,999. Copy their `plan_…` ids into `MUNSHI_RAZORPAY_PLAN_PRO` / `MUNSHI_RAZORPAY_PLAN_BUSINESS`.
3. Dashboard → **Webhooks → Add** → URL `https://<your-api-domain>/billing/webhook`, a strong secret (put it in `MUNSHI_RAZORPAY_WEBHOOK_SECRET`), events: `subscription.activated`, `subscription.charged`, `subscription.resumed`, `subscription.paused`, `subscription.halted`, `subscription.cancelled`, `subscription.completed`.
4. Test end to end with Razorpay's test cards/UPI, then confirm the plan changes on `/billing`.
5. To go live: complete Razorpay KYC and activate Subscriptions, switch to **live** keys and live plan ids, and re-create the webhook in live mode. Add a refund/cancellation policy, Terms and Privacy pages (Razorpay requires them on your site).

## 2. Production checklist
- `MUNSHI_ENV=production`: the API **refuses to start** with the default JWT secret. Without a webhook secret billing stays off (the webhook answers 503).
- `MUNSHI_JWT_SECRET`: `python -c "import secrets;print(secrets.token_urlsafe(48))"`
- Postgres for `MUNSHI_DATABASE_URL`; a persistent volume for `MUNSHI_DATA_DIR` (the per-customer DuckDB files) and nightly backups of both.
- HTTPS in front of the API and web (a load balancer or Caddy/Nginx); set `MUNSHI_CORS_ORIGINS` to your web domain only.
- Build the web image with `NEXT_PUBLIC_API_URL=https://api.<domain>`.
- Known limits to fix as you grow: agent memory lives in process (use LangGraph's Postgres checkpointer), rate limiting is per process (use Redis), and run more than one API replica only after both.

## 3. AWS (simple and cheap to start)
- **One EC2 instance** (t3.small, Ubuntu) with Docker: clone the repo, create `.env`, `docker compose up -d --build`. Put an Application Load Balancer or Caddy in front for HTTPS. Use an EBS volume for `/data`, and snapshot it daily.
- **Growing:** RDS Postgres for the app DB, ECS Fargate for `api` and `web`, EFS (or S3 + per-request download) for DuckDB files, CloudWatch for logs (structlog JSON) and alarms on `/metrics`.

## 4. Render (fastest)
- Postgres: Render PostgreSQL. API: Web Service from `backend/` (Docker), with a persistent disk mounted at `/data`. Web: Web Service from `web/` (Docker) with the `NEXT_PUBLIC_API_URL` build arg.
