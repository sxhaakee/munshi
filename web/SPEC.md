# Phase 3: Munshi web app (web/)

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4, already scaffolded in `web/` with dependencies installed. Also installed: `recharts`. Do not add other dependencies.

Backend base URL from `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`). Auth token (JWT from /auth/login or /auth/signup) kept in localStorage under `munshi_token`; all API calls go through `src/lib/api.ts` (typed fetch wrapper that adds the Bearer header, throws an `ApiError` with status + detail, and redirects to /login on 401).

## Pages
1. `/` landing: headline "Ask your business data anything.", sub "Upload your sales sheet. Ask in plain English. Get the number, the chart, and the SQL, with your customers' personal data never shown to the AI.", 3 feature cards (Plain-English answers · Charts and SQL you can check · Private by design: read-only, PII-masked, every step logged), pricing table from GET /billing/plans (Free ₹0, Pro ₹999/mo, Business ₹4,999/mo), CTA to /signup. Footer: "Made in Mangaluru".
2. `/signup`, `/login`: forms, inline errors from the API (409 email taken, 422 weak password, 401 wrong password).
3. `/app` (auth required): left sidebar = datasets (GET /datasets; upload button for .csv/.xlsx via POST /datasets multipart; "Load demo retail data" via POST /datasets/demo; delete) + threads (GET/POST /threads). Header shows plan and usage "12 / 50 questions" from GET /me with an Upgrade button.
   Main = chat for the selected thread:
   - Input box + send. Uses POST /threads/{id}/ask/stream (SSE over fetch with ReadableStream; parse `event:` / `data:` lines). While streaming, show the live agent steps as a vertical checklist (retrieve_schema → "Finding the right tables", write_sql → "Writing SQL", guard_sql → "Safety check", run_sql → "Running query", fix_sql → "Fixing a mistake", make_chart → "Drawing chart", answer → "Writing answer") with ms per step.
   - Final message: answer text; chart via Recharts (bar or line using result.columns/rows and chart.x/chart.y); collapsible "SQL" panel with copy button; collapsible results table (max 50 rows shown); error shown in a calm amber box.
   - History from GET /threads/{id}/messages.
   - 402 from ask → show the upgrade modal.
4. `/billing` (auth required): current plan + usage; Upgrade to Pro / Business → POST /billing/subscribe → open Razorpay Checkout (`https://checkout.razorpay.com/v1/checkout.js` loaded with next/script) with `key: key_id, subscription_id, name: "Munshi"`; on success show "Payment received, your plan updates in a few seconds" and poll GET /me every 3 s for up to 30 s.

## Look
Clean, light, trustworthy: white/stone background, ink text, one accent (emerald-600), Inter font, rounded-xl cards, generous spacing, works on mobile (sidebar collapses). No emojis in UI copy.

## Acceptance
`cd web && npm run lint && npm run build` passes with zero type errors. No `any` in `src/lib/api.ts` types.
