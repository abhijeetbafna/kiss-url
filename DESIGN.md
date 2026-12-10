# KissURL Design System

KissURL uses a Mintlify-inspired visual language adapted for a link-management product: an atmospheric sky-to-cream hero, clean documentation-like surfaces, black pill CTAs, and restrained mint accents. The landing hero is expressive; link management and modal workflows remain compact and functional.

## Foundations

Tokens are defined in `src/index.css`.

### Color

- Canvas and cards: `--bg-page`, `--bg-surface`
- Muted surfaces and separators: `--bg-subtle`, `--bg-muted`, `--border-subtle`
- Primary text: `--text-primary`; supporting text: `--text-secondary`, `--text-muted`
- Primary action: black (`--primary-bg`) with white text in light mode
- Brand accent: `--brand-green` (`#00d4a4`), deep accent `--brand-green-deep` (`#00b48a`), soft accent `--brand-green-soft` (`#7cebcb`)
- Marketing hero: `--color-hero-sky-from` to `--color-hero-sky-to`
- Semantic success, warning, and error states use their corresponding `--success-*`, `--warning-*`, and `--error-*` tokens.

Dark mode retains the existing product theme toggle with a custom dark palette and mint accent. The hero remains a light atmospheric band in both themes.

### Typography

- Inter is used for interface and editorial text.
- Geist Mono is used for URLs and code-like values.
- The hero uses `--type-hero` (responsive, up to 72px); section headings use the `--type-heading-*` scale.
- Application copy uses a 14px root size and 1.5 line-height for dense but readable management screens.

### Shape and spacing

- Buttons and badges use `--radius-full`.
- Inputs use `--radius-md`; standard cards use `--radius-lg`.
- Larger surfaces may use `--radius-xl` or `--radius-xxl`.
- Spacing tokens `--space-xxs` through `--space-hero` follow the 4px / 8px rhythm described in the Mintlify reference.

## Component guidance

- **Primary actions:** black pill buttons; mint is reserved for selected states, focus, and positive confirmations.
- **Secondary actions:** outlined or ghost pills, with visible hover and focus states.
- **Inputs:** neutral surfaces and hairline borders; focus uses the deep mint token.
- **Cards:** white or muted surfaces, 12px corners, subtle borders and restrained elevation.
- **Landing hero:** soft sky-to-cream gradient, centered headline, high-contrast shortener card, concise trust indicators.
- **Responsive navigation:** retain brand and primary action on narrow screens; hide secondary navigation controls rather than allowing horizontal overflow.

## Accessibility

- All interactive controls retain visible `:focus-visible` outlines.
- Reduced-motion preferences disable nonessential transitions and animations.
- Color is not the sole indicator for status.
- Validate keyboard behavior, contrast, screen-reader names, and 200% zoom as part of release QA.
