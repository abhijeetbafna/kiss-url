# Accessibility, Age, and Consent Review

## Accessibility

- Existing UI code uses semantic HTML in much of the interface and defines visible focus styles.
- Automated WCAG 2.2 AA validation is not yet part of the test pipeline.
- Required validation:
  - Run axe-core across the landing page, authentication, link creation, analytics, QR, and bio-page routes.
  - Test keyboard-only navigation and modal focus return.
  - Verify form labels, error associations, dialogs, zoom at 200%, and contrast in light/dark themes.
  - Re-check any third-party pixel or tracking UI before release.

## Consent

- The application does not currently set a verified consent banner or consent ledger.
- Tracking pixels are configurable data fields, not proven to be injected today. Non-essential third-party behavior must remain disabled until a documented consent model and legal jurisdiction decision exist.
- Essential authentication and application storage are separate from marketing/analytics consent.
- Consent controls must not use dark patterns, pre-checked choices, hidden withdrawal, or bundled acceptance.
- Withdrawals, timestamps, and policy versions should be auditable only if legally required and data-minimized.

## Age and user protection

- No age restriction or age-assurance requirement has been established.
- Do not collect additional birth-date or identity data solely to appear compliant.
- If a future service segment is restricted by law, perform jurisdiction and proportionality review before implementation.

