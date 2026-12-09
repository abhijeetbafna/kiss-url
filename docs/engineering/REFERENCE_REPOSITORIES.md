# Reference Repositories Catalog (`kiss-url`)

*Last verified via GitHub REST API on 2026-12-09.*

This catalog evaluates open-source repositories across the 12 engineering disciplines. Selected reference repositories are either **referenced** (standards/docs), **studied/cloned** into `../kiss-url-reference-repos/`, or **installed** as focused dev/security dependencies where justified by actual application needs.

---

## Discipline 1 — Website Compliance & Security Standards

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OWASP/ASVS** | https://github.com/OWASP/ASVS | HTML/Markdown | CC-BY-SA-4.0 | 3,873 / 871 | 2026-12-08 | Active | **Cloned** (`../kiss-url-reference-repos/ASVS`) — baseline security & compliance verification controls. |
| **OWASP/wstg** | https://github.com/OWASP/wstg | Markdown/CSS | CC-BY-SA-4.0 | 10,633 / 1,769 | 2026-12-09 | Active | **Referenced** — web security testing checklist for auth, SSRF, and API testing. |
| **OWASP/threat-dragon** | https://github.com/OWASP/threat-dragon | JavaScript | Apache-2.0 | 1,719 / 418 | 2026-12-09 | Active | **Referenced** — threat modeling methodology for redirect, webhook, and SSRF surfaces. |

**Selection Rationale**: OWASP ASVS and WSTG are the industry-standard open-source verification baselines. No runtime dependency needed.

---

## Discipline 2 — Accessibility, Age, Consent & User Protection

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **dequelabs/axe-core** | https://github.com/dequelabs/axe-core | JavaScript/HTML | MPL-2.0 | 7,999 / 1,026 | 2026-12-09 | Active | **Referenced / Optional DevTool** — automated WCAG 2.1/2.2 AA DOM checks (paired with Playwright or Vitest). |
| **GoogleChrome/lighthouse** | https://github.com/GoogleChrome/lighthouse | JavaScript | Apache-2.0 | 31,341 / 9,818 | 2026-12-09 | Active | **Referenced** — performance, accessibility, and best-practices auditing in CI/local browser. |
| **puppeteer/puppeteer** | https://github.com/puppeteer/puppeteer | TypeScript | Apache-2.0 | 95,952 / 9,603 | 2026-12-09 | Active | **Referenced** — headless browser automation (Playwright preferred for E2E in this stack). |

**Selection Rationale**: `axe-core` directly enforces WCAG 2.2 AA rules (contrast, labels, ARIA, focusable elements) without heavy runtime bloat.

---

## Discipline 3 — Privacy, Data, Terms & Policy Engineering

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **orestbida/cookieconsent** | https://github.com/orestbida/cookieconsent | JavaScript | MIT | 5,802 / 511 | 2026-12-05 | Active | **Referenced (Not Installed)** — lightweight vanilla JS CMP; evaluate only if non-essential tracking/cookies are enabled. |
| **kiprotect/klaro** | https://github.com/kiprotect/klaro | JavaScript | BSD-3-Clause (NOASSERTION on GitHub) | 1,530 / 298 | 2025-03-27 | Slower cadence | **Referenced (Not Installed)** — consent manager reference; `cookieconsent` is more actively maintained. |

**Selection Rationale**: `kiss-url` currently uses `localStorage` for theme/auth/fallback state and does not set third-party advertising cookies by default (though users can configure tracking pixels per link). Do **not** install a CMP until pixel/cookie firing behavior is governed by an explicit consent model.

---

## Discipline 4 — AI Subagents & Orchestration

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **wshobson/agents** | https://github.com/wshobson/agents | Python/Markdown | MIT | 43,383 / 4,596 | 2026-12-08 | Active | **Referenced** — Markdown-first specialist agent & skill definitions adaptable across AI tools. |
| **openai/openai-agents-python** | https://github.com/openai/openai-agents-python | Python | MIT | 31,122 / 5,197 | 2026-12-09 | Active | **Referenced** — lightweight handoff and guardrail patterns. |
| **langchain-ai/langgraph** | https://github.com/langchain-ai/langgraph | Python | MIT | 46,043 / 7,991 | 2026-12-09 | Active | **Referenced** — stateful graph orchestration (overkill for `kiss-url` runtime). |
| **crewAIInc/crewAI** | https://github.com/crewAIInc/crewAI | Python | MIT | 61,653 / 9,444 | 2026-12-09 | Active | **Referenced** — role-based crew pattern (overkill as a dependency). |

**Selection Rationale**: `kiss-url` is a Node/React app and does not need a Python multi-agent runtime. Adopting a Markdown-first, lightweight orchestration spec (`docs/agents/`) inspired by `wshobson/agents` and `ai-team-orchestration` avoids unnecessary complexity.

---

## Discipline 5 — Senior Full-Stack & Backend Engineering

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **expressjs/express** | https://github.com/expressjs/express | JavaScript | MIT | 69,785 / 26,112 | 2026-12-01 | Active | **Already Installed** (`^5.2.1`) — core API server. |
| **colinhacks/zod** | https://github.com/colinhacks/zod | TypeScript | MIT | 44,673 / 2,429 | 2026-12-02 | Active | **Candidate** — schema validation for request bodies and environment config. |
| **helmetjs/helmet** | https://github.com/helmetjs/helmet | TypeScript | MIT | 10,750 / 423 | 2026-12-09 | Active | **Recommended Install** — standard HTTP security headers for Express. |
| **express-rate-limit/express-rate-limit** | https://github.com/express-rate-limit/express-rate-limit | TypeScript | MIT | 3,324 / 267 | 2026-12-09 | Active | **Recommended Install** — brute-force & abuse protection on auth/public endpoints. |

---

## Discipline 6 — Cybersecurity Engineering

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OWASP/ASVS** | https://github.com/OWASP/ASVS | HTML/Markdown | CC-BY-SA-4.0 | 3,873 / 871 | 2026-12-08 | Active | **Cloned** — security verification checklist. |
| **semgrep/semgrep** | https://github.com/semgrep/semgrep | C/Python/OCaml | LGPL-2.1 | 18,274 / 1,249 | 2026-12-09 | Active | **Referenced** — static security rules for Express/JS/React (SSRF, XSS, weak crypto). |
| **zaproxy/zaproxy** | https://github.com/zaproxy/zaproxy | Java | Apache-2.0 | 16,409 / 2,749 | 2026-12-09 | Active | **Referenced** — DAST baseline scanning against local staging server. |

---

## Discipline 7 — Code Review & Refactoring

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **biomejs/biome** | https://github.com/biomejs/biome | Rust | Apache-2.0 | 26,421 / 1,483 | 2026-12-09 | Active | **Referenced** — fast formatter/linter (`kiss-url` already uses `oxlint`, keep `oxlint` to avoid duplicate linters). |
| **reviewdog/reviewdog** | https://github.com/reviewdog/reviewdog | Go | MIT | 9,797 / 519 | 2026-12-09 | Active | **Referenced** — CI PR annotation integration. |
| **semgrep/semgrep** | https://github.com/semgrep/semgrep | C | LGPL-2.1 | 18,274 / 1,249 | 2026-12-09 | Active | **Referenced** — custom anti-pattern & security rule enforcement. |

---

## Discipline 8 — UI/UX Engineering

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **shadcn-ui/ui** | https://github.com/shadcn-ui/ui | TypeScript | MIT | 130,351 / 11,550 | 2026-12-08 | Active | **Referenced** — accessible dialog, focus-trap, and form component patterns. |
| **radix-ui/primitives** | https://github.com/radix-ui/primitives | TypeScript | MIT | 19,828 / 1,372 | 2026-12-07 | Active | **Referenced** — WAI-ARIA modal/tab/popover keyboard & focus primitives. |
| **tailwindlabs/tailwindcss** | https://github.com/tailwindlabs/tailwindcss | TypeScript | MIT | 99,243 / 6,308 | 2026-12-09 | Active | **Referenced** — design token & spacing scale discipline (do not rewrite existing CSS unless justified). |

---

## Discipline 9 — AI Slop Detection & Prevention

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **scanaislop/aislop** | https://github.com/scanaislop/aislop | TypeScript | MIT | 816 / 49 | 2026-12-09 | Active | **Cloned** (`../kiss-url-reference-repos/aislop`) — deterministic scanner for dead code, swallowed errors, duplication. |
| **modem-dev/slop-scan** | https://github.com/modem-dev/slop-scan | TypeScript | MIT | 343 / 20 | 2026-12-07 | Active | **Referenced** — pattern-based AI slop detector. |
| **Vinay-O/slopscore** | https://github.com/Vinay-O/slopscore | JavaScript | MIT | 3 / 1 | 2026-07-15 | Low adoption | **Referenced** — 85-detector heuristic checklist; `aislop` is preferred for active maintenance. |

---

## Discipline 10 — Design Thinking & Product Reasoning

No code dependency required. Uses structured product frameworks (Jobs-to-be-Done, Empathy/Journey Mapping, Hypothesis-Driven Design) documented in `docs/product/DESIGN_THINKING_PROCESS.md` and aligned with `PRODUCT.md`.

---

## Discipline 11 & 12 — TDD, QA & Release Validation

| Repository | URL | Language | License | Stars / Forks | Last Pushed | Status | Integration Approach |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **vitest-dev/vitest** | https://github.com/vitest-dev/vitest | TypeScript | MIT | 17,732 / 2,316 | 2026-12-09 | Active | **Recommended DevDependency** — native Vite 8 integration for unit, API, and component tests. |
| **microsoft/playwright** | https://github.com/microsoft/playwright | TypeScript | Apache-2.0 | 102,183 / 7,126 | 2026-12-09 | Active | **Referenced / Future E2E** — cross-browser E2E + accessibility (`@axe-core/playwright`) verification. |
| **testing-library/react-testing-library** | https://github.com/testing-library/react-testing-library | JavaScript | MIT | 19,703 / 1,171 | 2026-08-27 | Active | **Recommended DevDependency (with Vitest)** — behavior-driven React component testing. |
| **jestjs/jest** | https://github.com/jestjs/jest | TypeScript | MIT | 45,493 / 6,795 | 2026-12-09 | Active | **Not Selected** — Vitest is preferred to avoid duplicating Vite's ESM/module config. |
