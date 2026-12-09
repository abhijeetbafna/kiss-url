# Anti-Slop & Code Quality Policy (`kiss-url`)

## Purpose
Prevent low-quality, bloated, or deceptive code patterns (whether human- or AI-written) from entering `kiss-url`. Code is judged strictly on **correctness, clarity, security, and verified behavior**.

## Prohibited Patterns ("AI Slop")
1. **Silent Exception Swallowing**: Empty `catch {}` or `catch (err) { return fallback }` that hides real server/validation errors (observed in `src/services/api.js` and `src/services/storageService.js`).
2. **Mock / Simulated Data Masquerading as Production Data**:
   - `AnalyticsModal.jsx` generates simulated live clicks (`twitter.com`, `linkedin.com`, etc.) in `useEffect`. Any simulated/demo stream must be **explicitly labeled as simulated** in the UI and never mixed with real click counts.
   - `FALLBACK_DEMO_USER` in `src/services/api.js` must not silently authenticate users with fake tokens when real API auth fails with 401/403/404.
3. **Weak Randomness**: `Math.random().toString(36)` for security-sensitive tokens or webhook secrets (`server/db.js:521`). Always use `node:crypto`.
4. **Coverage Theater**: Tests that assert mock call counts instead of real behavior, or tests that pass by skipping assertions.
5. **Dead Code & Unused Imports**: Currently 110 `oxlint` warnings; new code must introduce **zero** lint warnings.
6. **Overengineering & Unnecessary Dependencies**: Do not add heavy frameworks or wrappers that duplicate Vite/Express/React capabilities.

## Verification Gate
- Run `npm run lint` (`oxlint`), `npm run build`, and `npm test` after every change.
- Periodically audit with `scanaislop/aislop` patterns (dead exports, swallowed errors, duplicate logic).
