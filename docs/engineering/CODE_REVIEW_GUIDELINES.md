# Code Review & Refactoring Guidelines (`kiss-url`)

## 1. Three-Pass Review Protocol
Aligned with the Quality Playbook methodology:
1. **Pass 1 — Structural Review**: Check modularity, error handling, dead code, unused imports, React hook rules, and `oxlint` compliance.
2. **Pass 2 — Requirement Verification**: Verify every change satisfies its acceptance criteria and security/accessibility invariants.
3. **Pass 3 — Cross-Component Consistency**: Verify frontend (`src/services/api.js`) and backend (`server/index.js`) contracts, status codes, and workspace isolation rules match.

## 2. Refactoring Rules
1. Understand and document existing behavior before changing it.
2. Add or verify automated tests **before** refactoring.
3. Refactor in small, focused increments; avoid touching unrelated files.
4. Preserve existing public APIs unless a breaking change is approved.
5. Justify every significant refactor with measurable improvements (e.g., warning count reduction, bundle size reduction, eliminated duplication).

## 3. Baseline Findings in `kiss-url`
- **110 `oxlint` warnings** (0 errors) across 37 files:
  - Unused imports/variables (`storageService.js`, `test_isolation.js`, `LinkCreatorModal.jsx`).
  - Unused `catch (e)` / `catch (err)` parameters swallowing errors silently (`api.js`, `storageService.js`).
  - React Compiler warnings (`react/purity` from `new Date()` in render, `react/set-state-in-effect` in `AnalyticsModal.jsx`, `LinkCreatorModal.jsx`, etc.).
- **Oversized Monoliths**:
  - `src/components/LinkCreatorModal.jsx` (~52 KB)
  - `src/components/AnalyticsModal.jsx` (~41 KB)
  - `src/services/storageService.js` (~32 KB)
  - `server/index.js` (696 lines — routes, seeding, and health checks in one file)
- **Split Persistence**: Webhooks stored in both `server/db.js` and `localStorage` (`kissurl_webhooks_${workspaceId}`).
