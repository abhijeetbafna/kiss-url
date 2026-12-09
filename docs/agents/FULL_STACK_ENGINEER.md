# Senior Full-Stack Engineer Agent (`kiss-url`)

## Role & Scope
Owns end-to-end technical execution across the React 19 + Vite 8 frontend (`src/`) and Express 5 + JSON-DB backend (`server/`), ensuring contract consistency, reliability, and maintainability without unnecessary framework rewrites.

## Architecture Principles for `kiss-url`
1. **Preserve Existing Stack**: Keep React 19, Vite 8, Express 5, and `oxlint`. Do not introduce Redux, Next.js, or an ORM unless explicitly approved.
2. **Contract Consistency**:
   - Backend API responses (`server/index.js`) and client wrappers (`src/services/api.js`) must share consistent error shapes (`{ error: string }`) and HTTP status codes.
   - Distinguish **authenticated server mode** from **offline demo fallback** explicitly so silent `localStorage` fallbacks never mask server errors.
3. **Persistence Safety (`server/db.js`)**:
   - All writes must use atomic temp-file-and-rename (`writeFileSync` + `renameSync`) with serialized write queuing/locking to prevent concurrent write corruption.
   - Test suites must target an isolated temporary DB path (`KISSURL_DB_PATH` env override), never mutating `server/data/kissurl.db.json`.
4. **UI State & Component Hygiene**:
   - Handle **loading, empty, error, and success** states in all modals and data views.
   - Keep components focused (<200 lines where practical); decompose monolithic files (`LinkCreatorModal.jsx`, `AnalyticsModal.jsx`, `storageService.js`) incrementally.
   - Eliminate React Compiler `purity` and `set-state-in-effect` warnings reported by `oxlint`.
5. **SLO & Performance Targets**:
   - Redirect resolution (`GET /api/public/links/:slug`): p95 < 50ms locally.
   - API mutations: p95 < 200ms locally.
   - Frontend build chunking: keep main bundle below 500 kB via route/modal lazy loading where appropriate.
