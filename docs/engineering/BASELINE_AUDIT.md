# Baseline Audit: kiss-url

## Verified baseline

- `npm run build`: passes (Vite 8). Chunk-size warnings only.
- `npm run lint` (oxlint): passes with warnings. Unused imports in `LinkCreatorModal.jsx` (`Share2` ~line 25, `setFallbackUrl` ~line 131); setState-in-effect at ~line 152.
- `npm test`: passes. Test runner uses an isolated temporary JSON database and does not mutate repository data.
- `npm audit --omit=dev`: passes with 0 vulnerabilities after dependency updates.
- Live `GET /api/health`: passes.
- Production startup without `JWT_SECRET`: fails closed as required.
- `server/test_isolation.js`: 5/5 pass.
- `server/test_e2e.js`: 22/22 pass.
- No `npm test` script. No CI config (`.github` absent). Tests are not wired into any pipeline.

## Architecture

- Frontend: React 19 + Vite 8, dev port 5188.
- Backend: Express 5, port 5189.
- Persistence: JSON file DB (`server/db.js`, `server/data/kissurl.db.json`). Not a database server.
- Auth: JWT (30-day expiry) plus bcryptjs. Token stored in `localStorage`.
- Authorization: `requireAuth` and `requireWorkspaceAccess` middleware, workspace-scoped data.
- Dev tooling: concurrently, oxlint.

## What is implemented

- Account register and login, demo login.
- Workspaces with membership checks.
- Link creation, redirect/resolve, public resolve endpoint.
- Bio pages (public endpoints).
- Analytics, QR codes, pixels, custom domains, error branding.
- Webhooks with test endpoint.
- Link health check.

## Mismatches

- README says `cd link-pulse`, Supabase and Cloudflare, and has mojibake in emoji headings. None of this matches the code (JSON file DB, Express backend).
- README port and directory name are stale.

## Fragile / hard to maintain

- JSON file DB: no transactions, no concurrency control, full-file rewrites. Data loss risk under concurrent writes.
- Large frontend files: `LinkCreatorModal.jsx` (~52 KB), `AnalyticsModal.jsx` (~41 KB), `storageService.js` (~32 KB).
- Mixed persistence: some webhook data in `localStorage`, some server-side.
- Custom test scripts not connected to any runner or CI.
- Lint warnings left in place.

## Insecure (summary; see SECURITY_AUDIT.md)

- Hardcoded JWT fallback secret, open health-check fetch, demo login, weak webhook secret generation, no rate limiting, no helmet, unrestricted CORS.

## Recommended improvement order

1. Security fixes S1–S4 (see SECURITY_AUDIT.md).
2. Add `npm test` script wiring existing tests; add a CI workflow running build, lint, and tests.
3. Replace JSON file DB with a real store, or at minimum add atomic writes and a lock.
4. Correct README to match the code.
5. Clear lint warnings.
6. Split large components.

## Not verified

- Feature behavior beyond what the tests cover.
- Production deployment configuration.

No code has been changed.
