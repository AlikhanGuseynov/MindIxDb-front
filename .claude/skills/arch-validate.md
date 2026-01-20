# Architecture Validator

Validate codebase against project architecture rules and patterns.

## Usage

```bash
/arch-validate [--scope=api|components|all] [--fix]
```

Examples:
- `/arch-validate` - Validate entire codebase
- `/arch-validate --scope=api` - Validate only API layer
- `/arch-validate --scope=components --fix` - Validate and auto-fix components

## What This Skill Does

Scans codebase for violations of architecture rules defined in:
- `CLAUDE.md` - Project architecture overview
- `codex/api_usage.yaml` - API layer standards
- `docs/ui-style.md` - UI/UX patterns

## Validation Rules

### API Layer (`src/api/`)

**✅ Must Have:**
- All HTTP calls in service files only
- Services return `Observable<ResDto>`
- Separate `*.req.ts` and `*.res.ts` files
- Method naming follows conventions (list, getById, create, update, delete)
- Injectable with `providedIn: 'root'`
- Inject `HttpClient` and `AppConfigService`
- Use path aliases (`@api/*`) not relative imports

**❌ Must Not Have:**
- UI logic in services
- Component references
- Template/view references
- Mixed Req/Res DTOs
- Uninitialized DTO fields

**Example Violations:**
```typescript
// ❌ Bad: Uninitialized fields
export class UserReq {
  name: string;  // Should be: name = '';
}

// ❌ Bad: Mixing req/res
export class UserDto {  // Should split into UserReq and UserRes
  id: string;
  name: string;
}

// ❌ Bad: Relative import
import {UserRes} from './models/user.res';
// Should be:
import {UserRes} from '@api/user/models/user.res';
```

### Components (`src/app/`)

**✅ Must Have:**
- Standalone components
- OnPush change detection
- Async pipe for observable subscriptions
- Services injected via constructor
- Data loaded in ngOnInit
- Path aliases for imports

**❌ Must Not Have:**
- Direct HttpClient injection
- Nested subscriptions (use operators)
- Manual subscriptions for template data
- HTTP calls in components
- Logic in template expressions

**Example Violations:**
```typescript
// ❌ Bad: Direct HTTP in component
constructor(private http: HttpClient) {}

// ❌ Bad: Nested subscription
this.service.getData().subscribe(data => {
  this.service.getDetails(data.id).subscribe(details => {
    // nested!
  });
});

// ❌ Bad: Missing OnPush
@Component({
  // changeDetection missing or ChangeDetectionStrategy.Default
})

// ❌ Bad: Manual subscription for template
ngOnInit() {
  this.service.getData().subscribe(data => {
    this.data = data;  // Should use async pipe instead
  });
}
```

### Styling

**✅ Must Have:**
- PrimeNG components for UI
- Tailwind classes for styling
- Consistent card styling: `rounded-2xl border border-gray-300 bg-white p-6`
- Button patterns: `p-button-outlined p-button-secondary`

**❌ Must Not Have:**
- Inline styles (use classes)
- Glassmorphism (backdrop-blur) unless explicitly designed
- Heavy gradients
- Excessive shadows
- Emojis (unless user requested)

### Path Aliases

**✅ Correct:**
```typescript
import { AuthService } from '@api/auth/auth.service';
import { UserRes } from '@api/user/models/user.res';
import { Role } from '@shared/enums/role.enum';
import { NotificationService } from '@shared/service/notification.service';
```

**❌ Incorrect:**
```typescript
import { AuthService } from '../../../api/auth/auth.service';
import { UserRes } from './models/user.res';
```

## Validation Scopes

### `--scope=api`
Validates:
- All services in `src/api/`
- DTO structure and initialization
- Method naming conventions
- Import paths
- Return types

### `--scope=components`
Validates:
- All components in `src/app/`
- Change detection strategy
- Subscription patterns
- Service injection
- Template patterns

### `--scope=all` (default)
Validates both API and components, plus:
- Routing configuration
- Module structure
- Shared services
- Interceptors

## Auto-Fix (`--fix`)

When `--fix` is specified, automatically corrects:
- Path aliases (relative → alias)
- DTO field initialization
- Missing OnPush strategy
- Import statements
- Basic formatting issues

**Note:** Complex violations will be reported but not auto-fixed.

## Report Format

```
=== Architecture Validation Report ===

API Layer: 3 violations found
  ❌ src/api/user/user.service.ts:15
     Missing return type Observable<UserRes>

  ❌ src/api/user/models/user.req.ts:3
     Uninitialized field 'name: string' should be 'name = ""'

  ❌ src/api/product/product.service.ts:8
     Using relative import, should use @api/* alias

Components: 2 violations found
  ❌ src/app/features/dashboard/dashboard.component.ts:12
     Direct HttpClient injection - use API service instead

  ❌ src/app/features/profile/profile.component.ts:20
     Missing OnPush change detection strategy

Styling: 1 violation found
  ⚠️  src/app/features/home/home.component.html:10
     Using inline styles - prefer Tailwind classes

Summary: 6 violations (5 errors, 1 warning)
```

## Integration

Checks against:
- TypeScript compiler
- ESLint rules (if configured)
- Project patterns from `CLAUDE.md`
- API standards from `codex/api_usage.yaml`
- UI guide from `docs/ui-style.md`

## Post-Validation Steps

After running validation:
1. Review report carefully
2. Fix critical violations first (HTTP in components, missing types)
3. Run `--fix` for auto-fixable issues
4. Re-run validation to confirm fixes
5. Consider adding pre-commit hook for continuous validation

## Common Fixes

### Fix 1: Replace HttpClient with Service
```typescript
// Before
constructor(private http: HttpClient) {}
getData() {
  return this.http.get('/api/data');
}

// After
constructor(private dataService: DataService) {}
getData() {
  return this.dataService.list();
}
```

### Fix 2: Add OnPush
```typescript
// Before
@Component({
  selector: 'app-user',
  // ...
})

// After
@Component({
  selector: 'app-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ...
})
```

### Fix 3: Use Async Pipe
```typescript
// Before
ngOnInit() {
  this.service.getData().subscribe(data => this.data = data);
}

// After
ngOnInit() {
  this.data$ = this.service.getData();
}
// In template: <div *ngIf="data$ | async as data">
```

### Fix 4: Initialize DTO Fields
```typescript
// Before
export class UserReq {
  name: string;
  email: string;
}

// After
export class UserReq {
  name = '';
  email = '';
}
```
