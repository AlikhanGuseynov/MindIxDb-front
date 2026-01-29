# UI Redesign Checklist

## Components/pages updated
- Global UI tokens and primitives (`src/styles/ui-tokens.css`, `src/styles/ui-primitives.css`, `src/styles.scss`).
- Layout shell: header, sidebar, main wrapper.
- Shared components: chat table, chat chart, create subscription dialog.
- Auth flow: login, register, forgot password, auth wrapper.
- Organization pages: organization list, organization detail, organization header.
- Profile page and settings page.
- Dashboard page styling adjustments.
- Database view side panels and node styling.
- Chat UI styling updates.
- Contact Us form (PrimeNG inputs + button).
- Main page shadow/gradient cleanup.
- UI sandbox page (dev-only route).

## Known exceptions
- Feature pages in scripts/boards/subscriptions continue to rely on existing PrimeNG token-based Tailwind classes; they inherit the new global tokens and primitives but were not fully reworked to `.ui-card` in this pass.
