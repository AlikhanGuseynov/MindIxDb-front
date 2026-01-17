# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm start          # Start dev server at http://localhost:4200
npm run build      # Production build (output: dist/mind-ix-db-ui)
npm run watch      # Dev build with watch mode
npm test           # Run unit tests with Karma
```

## Architecture Overview

**Angular 19 SPA** with PrimeNG UI components and Tailwind CSS styling.

### Tech Stack
- Angular 19.2 (standalone components, OnPush change detection)
- PrimeNG 19.1.3 with Aura theme
- Tailwind CSS 4.1.4 + tailwindcss-primeui
- RxJS for reactive state
- SignalR for real-time communication
- ngx-echarts for charts
- Drawflow for flow visualization

### Directory Structure

```
src/
├── api/                    # API service layer (HTTP calls only)
│   ├── auth/
│   ├── chat/
│   ├── data-base/
│   ├── organization/
│   ├── project/
│   └── saved-scripts/
├── app/
│   ├── components/
│   │   ├── layout/         # header, sidebar, main-wrapper
│   │   └── shared/         # reusable components
│   ├── core/
│   │   ├── handlers/       # global-error.handler.ts
│   │   └── interceptors/   # error.interceptor.ts
│   ├── features/           # lazy-loaded feature modules
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── organization/
│   │   ├── project/
│   │   ├── data-base-view/
│   │   ├── chat/
│   │   └── scripts/
│   └── shared/
│       ├── services/       # app-config, token, storage, notification, signalr
│       ├── enums/
│       └── models/
└── environments/

codex/
├── swagger.json            # Backend API specification (source of truth)
├── api_usage.yaml          # API coding standards
└── AGENTS.md

docs/
└── ui-style.md             # UI/UX style guide
```

### Path Aliases (tsconfig.json)
```
@api/*              → src/api/*
@shared/components/* → src/app/components/*
@shared/enums/*     → src/app/shared/enums/*
@shared/models/*    → src/app/shared/models/*
@shared/service/*   → src/app/shared/services/*
```

## Key Patterns

### API Service Layer (`src/api/`)
- All HTTP calls must be in API services, never in components
- Services return `Observable<ResDto>`
- Separate `*.req.ts` and `*.res.ts` files for DTOs
- Method naming: `list()`, `getById()`, `create()`, `update()`, `delete()`, `search()`, `upload()`, `download()`, `run()`
- Use `codex/swagger.json` for endpoint schemas

### Component Patterns
- All components are standalone (Angular 19 API)
- Use OnPush change detection
- Use async pipe for subscriptions in templates
- Initialize data in `ngOnInit` or signals/effects, not constructors
- Never call HTTP directly from components

### Styling Rules (from `docs/ui-style.md`)
- Minimalist white surfaces with blue accents
- Cards: `rounded-2xl border border-gray-300 bg-white p-6`
- Buttons: prefer `p-button-outlined p-button-secondary`
- Use PrimeNG design tokens from the theme (see `src/app/app.config.ts`)
- Avoid glassmorphism, gradients, heavy shadows

### Routing
- Lazy-loaded feature modules
- Hierarchy: Organization → Project → Database
- Protected routes wrapped in MainWrapperComponent

### Error Handling
- AuthInterceptor: injects Bearer tokens
- ErrorInterceptor: handles 401 with token refresh, queues concurrent requests
- Components expose error state for UI, don't swallow errors

## Anti-Patterns to Avoid
- Direct HttpClient usage in components
- Nested subscribe calls (use switchMap/mergeMap instead)
- Template calling service methods that perform HTTP
- Mixing UI logic with API orchestration
- Reusing same DTO for request and response
