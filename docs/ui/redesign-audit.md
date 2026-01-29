# UI Redesign Audit (PrimeNG + Tailwind)

## Framework & dependencies
- **Angular**: 19.2.x (from `@angular/*` dependencies in `package.json`).
- **PrimeNG**: 19.1.3 (from `primeng` and `@primeng/themes` dependencies).
- **PrimeNG theme loading**: token-based theming via `providePrimeNG` with the Aura preset and `definePreset` in `src/app/app.config.ts`.
- **Tailwind setup**:
  - Tailwind v4 usage via `@use "tailwindcss"` in `src/styles.scss` and `@tailwindcss/postcss` in `.postcssrc.json`.
  - Global styles entry is `src/styles.scss` (registered in `angular.json`).

## Global styles entry points
- `src/styles.scss` (declared in `angular.json` styles array).

## Layout components (top-level)
- `src/app/components/layout/main-wrapper`
- `src/app/components/layout/header`
- `src/app/components/layout/sidebar`

## Shared UI components
- `src/app/components/shared/confirmation-modal`
- `src/app/components/shared/chat-table`
- `src/app/components/shared/chat-chart`
- `src/app/components/shared/create-subscription-dialog`
