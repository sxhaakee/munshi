# Deploying Munshi to munshi.shop (Render)

`render.yaml` at the repo root describes the website (`munshi-web`) and the API with a 1 GB disk for customer
DuckDB files (`munshi-api`), in Render's Singapore region. The app database is your **Supabase Postgres**
(free tier). Approximate cost: 2 × Render Starter ($7) + disk ($0.25) ≈ **$14/month**.

## 0. Get the Supabase connection string
Munshi needs the database URI, not the Supabase API keys. Supabase dashboard → your project → **Connect**
(or Project Settings → Database) → **Session pooler** → copy the URI. It looks like
`postgresql://postgres.<project-ref>:[YOUR-PASSWORD]@aws-0-<region>.pooler.supabase.com:5432/postgres`.
Use the *Session pooler* (port 5432), not the direct connection: Render has no IPv6, and Supabase's direct
host is IPv6-only. Replace `[YOUR-PASSWORD]` with your database password (reset it on that page if you don't
know it). Munshi converts the `postgresql://` prefix to the psycopg 3 driver by itself.

## 1. Create the services (10 minutes)
1. Sign in at dashboard.render.com with GitHub and give Render access to `sxhaakee/munshi`.
2. **New → Blueprint**, pick the repo, keep the branch `main`. Render reads `render.yaml`.
3. It asks for the secret values (leave Razorpay blank for now if it isn't ready; billing stays off, safely):
   - `GROQ_API_KEY`: your Groq key. `GOOGLE_API_KEY`: optional.
   - `MUNSHI_RAZORPAY_*`: from Razorpay (step 4).
   - `MUNSHI_DATABASE_URL`: the Supabase Session pooler URI from step 0.
   `MUNSHI_JWT_SECRET` is generated for you.
4. **Apply**. First build takes ~5 minutes. Check `https://munshi-api.onrender.com/healthz` says `{"status":"ok"}`
   and `https://munshi-web.onrender.com` shows the site.

## 2. Connect munshi.shop
In Render: `munshi-web` → Settings → Custom Domains → add `munshi.shop` and `www.munshi.shop`;
`munshi-api` → Custom Domains → add `api.munshi.shop`. Render then shows the exact DNS records. At your domain
registrar's DNS settings, add what it shows, typically:

| Type | Name | Value |
|---|---|---|
| A (or ALIAS/ANAME) | `@` | the IP Render shows for root domains |
| CNAME | `www` | `munshi-web.onrender.com` |
| CNAME | `api` | `munshi-api.onrender.com` |

Remove any old A/AAAA/parking records for `@` and `www`. DNS takes minutes to a few hours; Render issues free
HTTPS certificates automatically once it sees the records. The site is built to call `https://api.munshi.shop`.

## 3. After it's live
- Sign up on https://munshi.shop, load the demo data, ask a question.
- Rotate any API keys that were ever pasted into a chat.

## 4. Razorpay (when you're ready to take payments)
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
- `MUNSHI_ENV=production`: the API now **refuses to start** with the default JWT secret or without a webhook secret.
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
