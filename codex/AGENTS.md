# Codex agent configuration
instructions:
  - When working with API in Angular components, strictly follow the rules defined in codex/api_usage.yaml.
  - When creating pages or UI blocks, always follow the styles defined in docs/ui-style.md.
  - Every element rendering async data must show a PrimeNG p-skeleton placeholder while loading,
    never a spinner, "Loading..." text, an empty screen, or the empty state.
    See the "Loading States (Skeleton)" section in AGENTS.md.
  - For colors, borders, surfaces, and highlights, use PrimeNG design tokens via the theme (see src/app/app.config.ts).
  - Use codex/swagger.json as the single source of truth for
      - available endpoints
      - request/response schemas
      - HTTP methods
      - path and query parameters
