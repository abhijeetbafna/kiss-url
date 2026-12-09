# Security Audit: kiss-url

Scope: static review of `server/` and `src/services/api.js`. No dynamic testing against a running instance yet. Severity reflects code-level evidence only.

## Findings

| ID | Severity | Finding | Evidence |
|----|----------|---------|----------|
| S1 | High | Hardcoded JWT fallback secret. If `JWT_SECRET` is unset in deployment, tokens are forgeable by anyone who reads the repo. | `server/middleware/auth.js:4` |
| S2 | High | Unauthenticated `POST /api/links/health-check` fetches any user-supplied URL server-side (HEAD, then GET fallback). Open proxy / SSRF to internal networks and cloud metadata endpoints. | `server/index.js:536-586` |
| S3 | High | Demo login `POST /api/auth/demo` is unauthenticated and issues a real 30-day JWT for `demo@kissurl.dev` with a known password (`demo1234`). Risk depends on whether it is enabled in production. | `server/index.js:139`, `:18`, `:144` |
| S4 | Medium | Webhook secrets generated with `Math.random()` (10 base-36 chars, ~52 bits at most, not CSPRNG). Predictable signing keys. | `server/db.js:521` |
| S5 | Medium | Webhook test endpoint makes outbound requests to user-supplied URLs. Requires auth and workspace access, so the attacker must be a user, but it is still SSRF-capable. | `server/index.js:480` |
| S6 | Medium | `cors()` with no options allows any origin. Mitigated only if auth is header-based (Bearer), which it is, but still widens exposure. | `server/index.js:11` |
| S7 | Medium | No rate limiting on login, register, demo, or health-check. Enables brute force and abuse. | No limiter in `server/*.js` |
| S8 | Medium | No security headers (no helmet) and no explicit JSON body size limit. | `server/index.js:11-12`, `:692` |
| S9 | Low | `GET /api/workspaces/:workspaceId/error-branding` is unauthenticated. Exposes branding data for any workspace ID. Intent unclear. | `server/index.js:425-428` |
| S10 | Low | JWT stored in `localStorage` (XSS-readable). Active workspace ID is also stored there. | `src/services/api.js:8-17` |
| S11 | Low | Webhooks partly persisted in `localStorage` (`kissurl_webhooks_${workspaceId}`), so some data is client-side only and not access-controlled. | `src/services/api.js:310-367` |
| S12 | Low | Hardcoded support URL (`https://kiss.url/support`). Not a vulnerability; a config concern. | `server/db.js:454` |

## Checked and not a finding

- `requireWorkspaceAccess` precedence: `req.params.workspaceId` is checked first, so on routes with a path param the header/body/query values are ignored. Still a risk on any future route without a path param that relies on the header or body value.
- Login error message is generic ("Invalid email or password"). No user enumeration via login. Registration behavior not yet checked for enumeration.
- Passwords hashed with bcryptjs.

## Not yet verified (needs dynamic testing)

- Whether `/api/auth/demo` is gated in production (env flag or none).
- Whether the deployed instance runs with `JWT_SECRET` set.
- Whether health-check follows redirects into internal addresses (default `fetch` follows redirects).
- Registration enumeration and password policy.
- Body size limit default behavior in Express 5.

## Remediation order

1. S1: Fail startup when `JWT_SECRET` is unset in production. Random development fallback remains. Verified.
2. S2: Health-check requires auth, restricts schemes, and validates DNS addresses against private/reserved ranges. Redirect responses are not followed. Verified with code review; add private-address integration tests.
3. S3: Demo login is blocked in production unless `ENABLE_DEMO_LOGIN=true`. Verified.
4. S4: Webhook secrets use `crypto.randomBytes(32)`. Existing weak secrets should be rotated.
5. S5: Webhook test and click dispatch validate outbound URLs with the public-address guard and disable redirects.
6. S6, S7, S8: CORS can be restricted with `CORS_ORIGIN`; auth routes have a 15-minute rate limit; Helmet and a 1 MB JSON limit are enabled.
7. S9: Decide intent; if private, add `requireAuth` plus `requireWorkspaceAccess`.
8. S10, S11: Move webhook data server-side; evaluate httpOnly cookies for the token.

## Validation plan

- Unit/integration: test that health-check rejects `http://127.0.0.1`, `http://169.254.169.254`, and redirect chains to private IPs.
- Test that startup fails without `JWT_SECRET` in production mode.
- Test rate-limit responses (429) on login after N attempts.
- Re-run `test_isolation.js` and `test_e2e.js` after changes. Neither test covers security cases yet.

## Current remediation status

- Production JWT startup guard is implemented and tested.
- SSRF literals, including IPv4-mapped and compatible IPv6 forms, are blocked in unit regressions.
- Outbound webhook and health-check requests use the public-address guard and manual redirect handling.
- Webhook update/delete operations verify both workspace ownership and webhook ownership.
- Workspace, link, bio, webhook, pixel, and error-branding updates reject or strip server-managed fields.
- Custom-domain deletion verifies workspace ownership.
- Auth endpoints use rate limiting, Helmet, CORS configuration, and a 1 MB JSON body limit.
- Remaining work: live DNS-rebinding integration testing, redirect-hop pinning verification, access-token migration from localStorage, and production persistence.
