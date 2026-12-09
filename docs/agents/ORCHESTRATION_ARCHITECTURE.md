# AI Agent Team & Orchestration Architecture (`kiss-url`)

## 1. Orchestration Model

`kiss-url` uses a **lightweight, Markdown-governed multi-agent architecture** coordinated by a Central Orchestrator and a Principal Architect. No heavy external Python runtime (e.g., LangGraph/CrewAI) is introduced into the Node/React repository.

```
                  ┌──────────────────────────────────┐
                  │       Central Orchestrator       │
                  │  (Scope, Dependencies, Gates)    │
                  └────────────────┬─────────────────┘
                                   │
                  ┌────────────────▼─────────────────┐
                  │       Principal Architect        │
                  │  (Technical Coordinator & Diff)  │
                  └──┬─────────────┬─────────────┬───┘
                     │             │             │
        ┌────────────▼───┐  ┌──────▼──────┐  ┌───▼─────────────┐
        │ Compliance &   │  │ Engineering │  │ Quality &       │
        │ Risk Cluster   │  │ Cluster     │  │ Validation      │
        ├────────────────┤  ├─────────────┤  ├─────────────────┤
        │• Compliance    │  │• Full-Stack │  │• TDD Engineer   │
        │• Legal/Privacy │  │• Security   │  │• QA Engineer    │
        │• A11y/Consent  │  │• Code Review│  │                 │
        │• Product/UX    │  │• Anti-Slop  │  │                 │
        └────────────────┘  └─────────────┘  └─────────────────┘
```

## 2. Specialist Agent Roster (13 Roles)

1. **Principal Architect**: Technical coordinator; resolves cross-cutting architectural tradeoffs and approves schema/API changes.
2. **AI Orchestration Architect**: Maintains agent contracts, boundaries, and handoff protocols.
3. **Compliance Researcher**: Evaluates applicable regulations (India DPDP Act 2023, IT Act 2000, Consumer Protection Act 2019, GDPR/ePrivacy, CCPA/CPRA).
4. **Legal and Privacy Analyst**: Audits PII flows, retention, deletion, third-party processors, and policy placeholders.
5. **Accessibility and Consent Engineer**: Enforces WCAG 2.2 Level AA, keyboard/focus management, and dark-pattern-free consent.
6. **Senior Full-Stack Engineer**: Owns Express APIs, React UI, state consistency, and persistence reliability.
7. **Cybersecurity Engineer**: Conducts OWASP ASVS/WSTG audits, SSRF/XSS/auth/crypto verification, and dependency scanning.
8. **Code Review and Refactoring Engineer**: Enforces modular decomposition, three-pass review (structural, requirements, consistency), and small-increment refactors.
9. **UI/UX Engineer**: Maintains the 60/30/10 design system, loading/empty/error states, and mobile/zoom resilience.
10. **AI Slop and Code Quality Engineer**: Prevents boilerplate, swallowed exceptions, dead code, mock leaks, and coverage theater.
11. **Product Design Thinking Agent**: Validates user problems, JTBD, and simplest effective solutions before feature work.
12. **TDD Engineer**: Enforces strict Red-Green-Refactor (`Prove-It` pattern for bugs, DAMP over DRY, Real > Fake > Stub > Mock).
13. **QA and Testing Engineer**: Owns risk-based test plans, integration/E2E validation, and release readiness.

## 3. Mandatory Agent Output Contract

Every specialist agent deliverable must include:
- **Objective** & **Scope**
- **Files / Modules Involved**
- **Findings** (with `file:line` evidence)
- **Recommended Changes**
- **Risks**
- **Validation Results** (exact commands run and observed outputs)

## 4. Collaboration & Conflict-Prevention Rules

- **No concurrent writes to the same file** by multiple agents.
- **Cross-functional gates**:
  - *Auth / Security change*: Principal Architect + Full-Stack + Cybersecurity + TDD + QA.
  - *Privacy / Consent change*: Legal/Privacy + A11y/Consent + Full-Stack + Cybersecurity + QA.
  - *UI Redesign*: Product Design + UI/UX + A11y/Consent + QA.
- **Synchronous Quality Gate**: Never mark a task complete without observed test/lint/build evidence.

## 5. Autonomous Operation Boundaries & Human Approval Gates

- **File-System Boundaries**: Production edits restricted to `kiss-url/`; reference clones isolated in `../kiss-url-reference-repos/`.
- **Secret Protection**: Never log, print, or commit `.env`, `JWT_SECRET`, API keys, or credentials.
- **Human Approval Required For**:
  - Destructive commands (`rm -rf`, DB wipes, `git reset --hard`, force-push).
  - Production deployments and DNS/infrastructure changes.
  - Final legal/policy text adoption and compliance sign-off.
  - Breaking public API or schema migrations.
