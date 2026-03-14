# Booksmark UI Split Architecture

`booksmark-ui` is the standalone frontend extracted from the original monorepo at
`~/Documents/Booksmark workspace/booksmark-ai`.

## Current local architecture

- `booksmark-ui` serves the Next.js frontend on port `3000`
- `booksmark-backend` serves the Express API on port `8888`
- All browser `/api/*` requests in the UI are proxied to `booksmark-backend`
- Session cookies stay on the UI origin and are forwarded to the backend by the proxy

## Current state

The standalone UI now fetches auth and page data from `booksmark-backend`
instead of reading the database directly.

## Target architecture

To make the UI fully backend-only:

1. Keep adding backend read endpoints as new UI screens require them.
2. Keep all auth and mutations behind `booksmark-backend`.
3. Avoid reintroducing database or backend-only provider code into `booksmark-ui`.
