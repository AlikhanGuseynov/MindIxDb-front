# Component Generator

Generate Angular standalone component following project's UI/UX patterns and architecture rules.

## Usage

```bash
/component-gen <component-name> [--type=page|dialog|card|form] [--feature=<feature-name>]
```

Examples:
- `/component-gen user-profile --type=page --feature=dashboard`
- `/component-gen confirmation-dialog --type=dialog`
- `/component-gen stats-card --type=card --feature=analytics`

## What This Skill Does

1. **Creates Component Files**
   - `{name}.component.ts` - Standalone component with OnPush
   - `{name}.component.html` - Template with PrimeNG components
   - `{name}.component.scss` - Scoped styles (optional)

2. **Applies UI Style Guide** from `docs/ui-style.md`
   - Minimalist white surfaces with blue accents
   - Proper card styling: `rounded-2xl border border-gray-300 bg-white p-6`
   - PrimeNG button patterns: `p-button-outlined p-button-secondary`
   - Design tokens from Aura theme

3. **Follows Architecture Rules**
   - Standalone component
   - OnPush change detection
   - Async pipe for observables
   - No HTTP calls (delegates to services)
   - Proper path aliases for imports

## Component Types

### Page Component
Full-page view with routing
```typescript
@Component({
  selector: 'app-{name}',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, /* PrimeNG modules */],
  template: `
    <div class="container mx-auto p-6">
      <h1 class="text-3xl font-bold mb-6">{Title}</h1>
      <!-- Content -->
    </div>
  `
})
```

### Dialog Component
Modal/dialog with PrimeNG Dialog
```typescript
@Component({
  selector: 'app-{name}-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogModule, ButtonModule, /* ... */],
  template: `
    <p-dialog [visible]="visible" [modal]="true" [dismissableMask]="true">
      <!-- Dialog content -->
    </p-dialog>
  `
})
```

### Card Component
Reusable card with consistent styling
```typescript
@Component({
  selector: 'app-{name}-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-2xl border border-gray-300 bg-white p-6 shadow-sm">
      <!-- Card content -->
    </div>
  `
})
```

### Form Component
Form with validation and PrimeNG inputs
```typescript
@Component({
  selector: 'app-{name}-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, InputTextModule, /* ... */],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <!-- Form fields -->
    </form>
  `
})
```

## Standard Patterns

### Service Injection
```typescript
constructor(
  private serviceApi: SomeService,
  private notificationService: NotificationService,
  private router: Router
) {}
```

### Data Loading
```typescript
ngOnInit() {
  this.loadData();
}

private loadData() {
  this.data$ = this.serviceApi.getData().pipe(
    catchError(error => {
      this.notificationService.error('Failed to load data');
      return of(null);
    })
  );
}
```

### Template Subscription
```html
<div *ngIf="data$ | async as data">
  <!-- Use data here -->
</div>

<p-progressSpinner *ngIf="!(data$ | async)"></p-progressSpinner>
```

## PrimeNG Component Imports

Common imports to include:
```typescript
// Layout
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';

// Buttons
import { ButtonModule } from 'primeng/button';
import { SplitButtonModule } from 'primeng/splitbutton';

// Forms
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';

// Data
import { TableModule } from 'primeng/table';
import { DataViewModule } from 'primeng/dataview';

// Overlays
import { DialogModule } from 'primeng/dialog';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { TooltipModule } from 'primeng/tooltip';

// Feedback
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
```

## UI Style Checklist

- ✅ Use `rounded-2xl` for cards and containers
- ✅ Border: `border border-gray-300`
- ✅ Background: `bg-white` for surfaces
- ✅ Padding: `p-6` for cards, adjust as needed
- ✅ Shadow: `shadow-sm` for subtle elevation
- ✅ Buttons: prefer `p-button-outlined p-button-secondary`
- ✅ Text: proper hierarchy with `text-3xl`, `text-xl`, `text-base`
- ✅ Spacing: consistent use of `gap-4`, `space-y-4`, etc.
- ❌ Avoid glassmorphism (backdrop-blur)
- ❌ Avoid heavy gradients
- ❌ Avoid excessive shadows

## Location Rules

- **Feature components**: `src/app/features/{feature}/components/{name}/`
- **Shared components**: `src/app/components/shared/{name}/`
- **Layout components**: `src/app/components/layout/{name}/`

## Required Checks

Before generating:
1. Check if component already exists - ask user if should overwrite
2. Verify feature directory exists (if --feature specified)
3. Confirm component type matches use case
4. Check for similar existing components to maintain consistency

After generating:
1. Verify all PrimeNG imports are correct
2. Check OnPush change detection is set
3. Ensure async pipe is used for observables
4. Validate no HTTP calls in component
5. Confirm styling follows ui-style.md

## Anti-Patterns to Avoid

- ❌ Direct HttpClient injection
- ❌ Nested subscriptions (use operators instead)
- ❌ Manual subscription without async pipe for templates
- ❌ Default change detection (always use OnPush)
- ❌ Logic in template expressions
- ❌ Inline styles (use classes)
- ❌ Emojis in UI (unless explicitly requested)

## Files Generated

```
src/app/features/{feature}/components/{name}/
├── {name}.component.ts
├── {name}.component.html
└── {name}.component.scss (optional)
```

## Post-Generation Steps

Remind user to:
1. Add component to routing if it's a page
2. Import component where it will be used
3. Test responsive behavior
4. Add proper ARIA labels for accessibility
5. Consider adding loading/error states
