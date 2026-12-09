# Compliance Matrix

This matrix records implementation evidence, not legal conclusion. Jurisdiction-specific applicability must be confirmed by qualified legal counsel.

| Requirement area | Representative source | Applicability | Current status | Evidence | Required action | Responsible specialist |
|---|---|---|---|---|---|---|
| Secure application baseline | OWASP ASVS / WSTG | Applicable | Partial | Helmet, JSON limit, auth middleware, JWT secret guard, workspace authorization | Complete threat model, rate-limit validation, security regression tests | Security Architect |
| Outbound URL safety | OWASP SSRF guidance | Applicable | Partially implemented | `server/security/urlGuard.js`; health check, webhook test, and webhook dispatch use public-address validation | Revalidate redirect hops and add automated private-address tests | Security Architect |
| Data protection & deletion | GDPR/UK GDPR and analogous laws | Depends on user jurisdiction | Not established | JSON file persistence; workspace and link deletion implemented | Publish a privacy notice and establish retention/deletion procedures | Legal / Privacy |
| Accessibility | WCAG 2.2 AA | Expected for public service | Partial / unverified | Existing semantic components and focus styles | Run axe and keyboard testing, document exceptions | UI/UX / QA |
| Cookie/tracking consent | GDPR ePrivacy and applicable equivalents | Conditional | Not established | Tracking pixels and third-party IDs are configurable | Obtain legal review before pixel activation; enforce consent before non-essential scripts | Legal / Privacy |
| Age assurance | Jurisdiction dependent | Not currently established | Unknown | No age-restricted product flow | Do not collect age data until a documented legal requirement exists | Legal |
| User consent & withdrawal | Applicable privacy/eprivacy law | Conditional | Not established | No consent ledger or withdrawal workflow | Add auditable consent only for features requiring it | Legal / Full-Stack |
| Terms, privacy, and security notices | Consumer/digital-service law | Likely | Missing | README is the only public documentation; no policy pages found | Draft and publish applicable policies | Legal / Product |
| Password and authentication security | OWASP ASVS | Applicable | Partial | bcryptjs password hashes; JWT bearer authentication | Add password policy, lockout/rate-limit telemetry, and secure cookie review | Security Architect |
| Abuse prevention | Service security | Applicable | Partial | Auth route rate limiting | Add production telemetry and limits for public redirects/leads/webhooks | Security Architect / Backend |
| Data portability | GDPR and comparable laws | Depends on jurisdiction | Partial | CSV/JSON export surfaces exist | Verify export completeness and deletion interaction | Privacy / QA |

