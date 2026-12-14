# Munshi Web App

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 frontend for Munshi.

## Environment Variables

Configure the FastAPI backend base URL via `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`):

```bash
export NEXT_PUBLIC_API_URL=http://localhost:8000
```

Or create `web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Running Against the Backend

1. Start the FastAPI backend from `backend/` (ensure `MUNSHI_CORS_ORIGINS` includes `http://localhost:3000`, which is the default):

```bash
cd backend
.venv/bin/uvicorn munshi.api.app:create_app --factory --reload --port 8000
```

2. Start the Next.js development server from `web/`:

```bash
cd web
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
cd web
npm run lint
npm run build
```
