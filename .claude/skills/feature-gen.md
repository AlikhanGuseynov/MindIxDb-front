# Feature Module Generator

Generate a complete feature module with routing, components, and services following project architecture.

## Usage

```bash
/feature-gen <feature-name> [--api-domain=<domain>] [--pages=<page1,page2>]
```

Examples:
- `/feature-gen analytics --api-domain=analytics --pages=dashboard,reports`
- `/feature-gen settings --pages=profile,preferences,security`
- `/feature-gen notifications`

## What This Skill Does

1. **Creates Feature Structure**
   ```
   src/app/features/{feature}/
   ├── {feature}.routes.ts          # Lazy-loaded routes
   ├── components/
   │   ├── {page1}/                  # Page components
   │   └── {page2}/
   └── (services/)                   # Optional feature-specific services
   ```

2. **Generates Routes Configuration**
   - Lazy-loaded with Angular Router
   - Protected routes if needed
   - Breadcrumb configuration
   - Meta tags for SEO

3. **Creates Page Components**
   - Standalone components with OnPush
   - Proper PrimeNG imports
   - Follows UI style guide
   - Ready for API integration

4. **Generates API Service** (if --api-domain specified)
   - Uses `/api-service-gen` skill
   - Creates service in `src/api/{domain}/`
   - Generates request/response DTOs

## Feature Structure

### Routes File (`{feature}.routes.ts`)
```typescript
import { Routes } from '@angular/router';

export const {FEATURE}_ROUTES: Routes = [
  {
    path: '',
    redirectTo: '{default-page}',
    pathMatch: 'full'
  },
  {
    path: '{page1}',
    loadComponent: () => import('./components/{page1}/{page1}.component')
      .then(m => m.{Page1}Component),
    data: { breadcrumb: '{Page1}' }
  },
  {
    path: '{page2}',
    loadComponent: () => import('./components/{page2}/{page2}.component')
      .then(m => m.{Page2}Component),
    data: { breadcrumb: '{Page2}' }
  }
];
```

### Page Component Structure
```typescript
import { Component, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { {Domain}Service } from '@api/{domain}/{domain}.service';
import { NotificationService } from '@shared/service/notification.service';
// PrimeNG imports...

@Component({
  selector: 'app-{page-name}',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    // PrimeNG modules
  ],
  templateUrl: './{page-name}.component.html'
})
export class {PageName}Component implements OnInit {

  constructor(
    private {domain}Service: {Domain}Service,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  private loadData() {
    // Load data using service
  }
}
```

### Template Structure
```html
<div class="container mx-auto p-6">
  <div class="mb-6 flex items-center justify-between">
    <h1 class="text-3xl font-bold">{Page Title}</h1>
    <div class="flex gap-2">
      <!-- Action buttons -->
    </div>
  </div>

  <div class="rounded-2xl border border-gray-300 bg-white p-6">
    <!-- Main content -->
  </div>
</div>
```

## Integration with Main Routes

After generation, update `src/app/app.routes.ts`:

```typescript
{
  path: '{feature}',
  loadChildren: () => import('./features/{feature}/{feature}.routes')
    .then(m => m.{FEATURE}_ROUTES),
  canActivate: [authGuard]  // If protected
}
```

## Standard Pages Pattern

### List Page
- Table with data from API
- Search/filter controls
- Pagination
- Create/Edit/Delete actions

### Detail Page
- Display single entity
- Edit button
- Nested data (tabs or cards)
- Breadcrumb navigation

### Form Page (Create/Edit)
- Reactive form
- Validation
- Submit/Cancel buttons
- Error messages

### Dashboard Page
- Summary cards
- Charts (using ngx-echarts)
- Quick actions
- Recent activity

## Feature-Specific Services

Optional services in `src/app/features/{feature}/services/`:
- State management (if complex local state)
- Business logic orchestration
- Caching layer
- WebSocket/SignalR integration

**Note:** For simple CRUD, use API services directly. Only create feature services for complex orchestration.

## Required Checks

Before generating:
1. Check if feature directory exists - ask if should overwrite
2. Verify API domain exists (if specified) or will be created
3. Confirm page names and routing structure
4. Check for similar features to maintain consistency

After generating:
1. Verify routes file exports correctly
2. Check all components are standalone
3. Ensure proper imports and path aliases
4. Validate routing configuration
5. Test lazy loading works

## Common Feature Patterns

### With Authentication
```typescript
// In routes
canActivate: [authGuard]

// In component
constructor(
  private authService: AuthService,
  // ...
) {}
```

### With Organization/Project Context
```typescript
// Get from route params
constructor(private route: ActivatedRoute) {}

ngOnInit() {
  this.route.params.subscribe(params => {
    const orgId = params['orgId'];
    const projectId = params['projectId'];
    this.loadData(orgId, projectId);
  });
}
```

### With Real-time Updates (SignalR)
```typescript
constructor(
  private signalrService: SignalrService,
  // ...
) {}

ngOnInit() {
  this.signalrService.on('{EventName}', (data) => {
    // Handle real-time update
  });
}
```

## Anti-Patterns to Avoid

- ❌ Creating feature service for simple CRUD (use API service)
- ❌ Mixing routing logic in components
- ❌ Duplicate API calls (use state management)
- ❌ Non-lazy loaded routes for features
- ❌ Missing breadcrumbs/navigation
- ❌ Inconsistent page layouts

## Files Generated

```
src/app/features/{feature}/
├── {feature}.routes.ts
├── components/
│   ├── {page1}/
│   │   ├── {page1}.component.ts
│   │   ├── {page1}.component.html
│   │   └── {page1}.component.scss (optional)
│   └── {page2}/
│       ├── {page2}.component.ts
│       ├── {page2}.component.html
│       └── {page2}.component.scss (optional)
└── services/ (optional)
    └── {feature}.service.ts

src/api/{domain}/ (if --api-domain specified)
├── {domain}.service.ts
└── models/
    ├── create-{domain}.req.ts
    ├── {domain}.res.ts
    └── ...
```

## Post-Generation Steps

Remind user to:
1. Add feature routes to `src/app/app.routes.ts`
2. Update navigation menu if needed
3. Add feature to sidebar/header navigation
4. Configure route guards (auth, role-based)
5. Test all routes and lazy loading
6. Add feature-specific error handling
7. Update documentation

## Example: Analytics Feature

```bash
/feature-gen analytics --api-domain=analytics --pages=dashboard,reports,settings
```

Generates:
- Routes: `/analytics`, `/analytics/dashboard`, `/analytics/reports`, `/analytics/settings`
- Components: DashboardComponent, ReportsComponent, SettingsComponent
- API Service: AnalyticsService with CRUD methods
- DTOs: AnalyticsRes, CreateAnalyticsReq, etc.

Integration:
```typescript
// app.routes.ts
{
  path: 'analytics',
  loadChildren: () => import('./features/analytics/analytics.routes')
    .then(m => m.ANALYTICS_ROUTES),
  canActivate: [authGuard]
}
```
