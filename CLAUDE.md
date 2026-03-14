# Booksmark UI

This is the standalone **frontend** for the Booksmark project.

## Architecture

```
booksmark-ui  (Next.js, port 3000)   ←──── User browser
      │
      │  All /api/* requests are proxied via next.config.mjs rewrites
      ▼
booksmark-backend  (Express, port 8888)
      │
      ▼
Supabase / PostgreSQL
```

## Backend

All API logic lives in the separate `booksmark-backend` repo
(`~/Documents/booksmark-backend`), which runs as an Express server on port **8888**.

The Next.js `rewrites()` in `next.config.mjs` transparently forwards every
`/api/*` request to that server — frontend components call `/api/...` with no
URL changes needed.

## Environment Variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of booksmark-backend (default: `http://localhost:8888`) |
| `NEXT_PUBLIC_APP_URL` | Public URL of this UI (used for OAuth redirects) |

## Sync Rule

**Whenever frontend-related changes are made in the monorepo
(`~/Documents/Booksmark workspace/booksmark-ai`), those changes must also be
committed to this repository.**

Frontend-related changes include:
- `src/app/` pages (excluding `src/app/api/` — those belong to booksmark-backend)
- `src/components/`
- `src/contexts/`
- `src/lib/utils.ts`, `constants.ts`, `indexdb.ts`, `deckUtils.ts`
- `public/` assets
- `tailwind.config.js`, `postcss.config.js`, `tsconfig.json`
- `next.config.mjs`, `package.json`

## Local Development

```bash
# Terminal 1 — Backend
cd ~/Documents/booksmark-backend
npm run dev          # Express on :8888

# Terminal 2 — Frontend
cd ~/Documents/booksmark-ui
npm run dev          # Next.js on :3000
```

## Running with ngrok

```bash
# Expose backend
ngrok http 8888      # → copy https URL → set NEXT_PUBLIC_API_URL in .env.local

# Expose frontend
ngrok http 3000      # → copy https URL → set NEXT_PUBLIC_APP_URL in .env.local
                     # Also update APP_URL in booksmark-backend/.env
                     # and update Google/X OAuth redirect URLs in their consoles
```
