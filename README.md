# Booksmark UI

Standalone Next.js frontend for Booksmark.

This repo is the UI extracted from the original monorepo at
`~/Documents/Booksmark workspace/booksmark-ai`.

## Local development

1. Run `booksmark-backend` on `http://localhost:8888`
2. Copy `.env.example` to `.env.local` and fill in the required values
3. Run this repo on `http://localhost:3000`

All browser `/api/*` requests are proxied to `booksmark-backend` so the backend
can act as the API service for the standalone UI.

Booksmark AI is a Next.js application that helps users sync their X (Twitter) bookmarks, auto-organize them with AI, and chat with an assistant over their saved knowledge.

## What The App Does

- Auth flow:
  - Sign in with Google first.
  - Link X account in onboarding (OAuth 2.0 + PKCE).
- Bookmark ingestion:
  - Pulls bookmarks from X API.
  - Stores rich tweet metadata in Postgres.
- AI enrichment:
  - Generates summaries, tags, takeaways, and insights.
  - Suggests/creates collections and assigns bookmarks automatically.
- Knowledge UX:
  - Browse bookmarks and collections.
  - Open a bookmark detail view with AI summary + takeaways.
  - Use a context-aware assistant in a right sidebar (global or collection context).
- Extras:
  - PWA manifest + service worker.
  - Visual deck prototype for long-form bookmarks.
  - Billing/settings/schedule/explore screens (partly productized, partly mock).

## Tech Stack

- Framework: Next.js (App Router), React 19, TypeScript
- Styling: CSS Modules + global design tokens, Tailwind available
- Database: Postgres (Supabase-compatible) via Drizzle ORM
- AI: OpenAI Node SDK
- Auth/session:
  - Google OAuth (login identity)
  - X OAuth (bookmark access)
  - JWT session cookie using `jose`
- Animation/icons: Framer Motion, Lucide React

## High-Level Architecture

1. User signs in with Google (`/api/auth/google/*`), session cookie is created.
2. User links X account in onboarding (`/api/auth/x/*`), X refresh token is stored.
3. Bookmark sync endpoint (`/api/bookmarks/sync`) fetches from X, upserts in DB.
4. AI organizer runs:
   - bookmark-level insight
   - collection-level synthesis
   - user-level “second brain” profile
5. UI pages read from DB (bookmarks, collections, insights).
6. Assistant endpoint (`/api/chat`) builds context from bookmark/insight data and answers with OpenAI.

## Important Directories

- `src/app/`: Next.js routes (pages + API routes)
- `src/components/`: UI components (dashboard, bookmarks, collections, onboarding, etc.)
- `src/lib/db/`: Drizzle DB connection, schema, query helpers, migration runner
- `src/lib/ai/`: AI orchestration (`categorizer`, `insights`, OpenAI client)
- `src/lib/auth/`: session and X token refresh helpers
- `drizzle/`: SQL migrations + Drizzle metadata snapshots
- `public/`: static assets, app icons, `manifest.json`, `sw.js`

## Database Model (Core Tables)

- `users`: unified identity (Google + linked X account), profile info, refresh token, onboarding status
- `bookmarks`: synced X bookmarks + tweet metadata + AI tags/summary
- `collections`: user collections for grouped bookmarks
- `genai_insights`: AI outputs for bookmark/collection/user targets
- `chat_messages`: assistant chat history with context metadata
- `digests`: digest scheduling/send status scaffold

Schema source: `src/lib/db/schema.ts`

## Main Web Routes

- `/`: landing page (redirects signed-in users)
- `/login`: Google login screen
- `/onboarding`: 3-step onboarding (link X, sync/analyze, complete)
- `/dashboard`: overview cards + quick search + recent bookmarks
- `/bookmarks`, `/bookmarks/[id]`: bookmark list/detail
- `/collections`, `/collections/[id]`, `/collections/[id]/bookmarks/[tweetId]`
- `/explore`, `/explore/[id]`: explore mock/campaign content
- `/settings`, `/billing`, `/profile`, `/schedule`, `/library`, `/saved`

Shared dashboard shell: `src/components/dashboard/DashboardLayout.tsx`

## API Endpoints

- Auth:
  - `GET /api/auth/google/login`
  - `GET /api/auth/google/callback`
  - `GET /api/auth/x/login`
  - `GET /api/auth/x/callback`
  - `GET /api/auth/session`
  - `POST /api/auth/logout`
  - `GET|POST /api/auth/x/logout`
- Bookmarks:
  - `POST /api/bookmarks/sync` (sync from X + trigger AI organization)
  - `POST /api/bookmarks/organize` (manual AI organization trigger)
  - `GET /api/bookmarks/index` (lightweight bookmark index payload)
- AI:
  - `POST /api/ai/insights` (manual trigger: bookmark/collection/user analysis)
  - `GET|POST /api/chat` (chat history + assistant responses)
- Collections:
  - `POST /api/collections/create`
- Onboarding:
  - `POST /api/onboarding/complete`

## Auth And Route Protection

- `src/proxy.ts` acts as middleware-style route protection:
  - Redirects unauthenticated users to `/login`
  - Enforces onboarding before protected pages
  - Redirects logged-in users away from `/login` when appropriate
  - Refreshes session cookie TTL

## Environment Variables

Create `.env.local` with:

```bash
DATABASE_URL=...
SESSION_SECRET=...

GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

X_CLIENT_ID=...
X_CLIENT_SECRET=...

OPENAI_API_KEY=...

NEXT_PUBLIC_APP_URL=http://localhost:3000
# Optional dev-only workaround:
# NODE_TLS_REJECT_UNAUTHORIZED=0
```

Notes:
- `SESSION_SECRET` has a dev fallback in code, but should always be set explicitly.
- `NEXT_PUBLIC_APP_URL` must match OAuth callback settings.

## Local Development

```bash
npm install
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`.

## NPM Scripts

- `npm run dev`: start local dev server
- `npm run build`: production build
- `npm run start`: run built app
- `npm run lint`: Next.js lint
- `npm run db:generate`: generate Drizzle migrations
- `npm run db:push`: push schema directly
- `npm run db:migrate`: run SQL migrations from `drizzle/`

## Current Status / Notes

- The project is feature-rich in bookmarks, collections, onboarding, and AI chat.
- Some sections are scaffold or partially mock (for example parts of Explore/Billing/Schedule and deck generation behavior).
- `src/lib/indexdb.ts` exists for local bookmark caching/search, while write-path integration is still partial.
