# Frontend Routing

This is the Angular frontend project.

## Use This Project For
- Pages, components, templates, styles, PrimeNG UI, forms, routing, guards, and frontend state.
- API calls from Angular services and UI integration with backend responses.
- Browser-visible behavior and layout issues.

## Rules
- Follow `codex/AGENTS.md` for API usage, Swagger source of truth, and UI style references.
- Do not invent backend endpoints or response shapes. Check `codex/swagger.json` or the backend project.
- If a UI change requires a backend contract change, update the backend first or clearly identify the missing contract.
- Keep frontend fixes scoped; avoid unrelated component rewrites.

## Loading States (Skeleton)
Every UI element that renders data fetched asynchronously must show a PrimeNG skeleton
(`p-skeleton`, https://primeng.dev/skeleton) while that data is loading. This applies to new
components and to any component you touch.

### Rules
- Use `p-skeleton` for content placeholders. Do not use spinners (`pi pi-spin`), "Loading..." text,
  or an empty screen for content that will be replaced by data.
- Keep spinners only for action feedback inside controls: `[loading]` on `p-button`, inline status
  of a running operation.
- The skeleton must mirror the real layout it replaces: same container, same grid/columns, same
  approximate sizes. A card list gets skeleton cards, a table gets skeleton rows, a header gets
  skeleton lines for title/description/meta.
- Order of states in a template is always: `loading` -> `empty` -> `data`.
  ```html
  @if (isLoading()) { <!-- skeleton --> }
  @else if (items().length === 0) { <!-- empty state --> }
  @else { <!-- data --> }
  ```
- Never show the empty state ("No projects yet", "No databases...") while data is still loading.
- Track loading with a `signal<boolean>(true)` per data source, set it in the API call via
  `finalize(() => this.xLoading.set(false))` so errors also clear the skeleton. Independent
  requests on one page get independent flags (e.g. `isOrganizationLoading` / `isProjectsLoading`).
- For repeated placeholders declare a `readonly skeletonItems = [1, 2, 3, ...]` field on the
  component and iterate with `@for (item of skeletonItems; track item)`. Do not inline the array
  in the template.
- Presentational child components receive a `@Input() loading` and render their own skeleton;
  the parent does not hide them while loading.
- Import the standalone `Skeleton` from `primeng/skeleton` (or `SkeletonModule` where the component
  already imports PrimeNG modules).
- Use design tokens for skeleton containers/borders (`var(--p-content-border-color)`,
  `var(--p-surface-0)`); size skeletons in `rem`, use `shape="circle"` + `size` for avatars and
  `borderRadius` for buttons/tiles.

### Reference Implementations
- `src/app/features/organization/organization-list/organization-list.component.html` — card grid
- `src/app/features/organization/organization-by-id-header/organization-by-id-header.component.html` — header with `@Input() loading`
- `src/app/features/project/project-by-id/project-by-id.component.html` — page shell + table rows
