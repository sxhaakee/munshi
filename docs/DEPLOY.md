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
