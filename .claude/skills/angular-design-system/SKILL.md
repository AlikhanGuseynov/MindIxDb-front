# Angular shadcn/ui Design System Skill

## Purpose
This skill enables Claude to implement shadcn/ui design system components in Angular applications with proper TypeScript types, SCSS styling, and accessibility features.

## When to Use This Skill
- Creating new UI components in Angular
- Converting Figma designs to Angular code
- Implementing forms with reactive forms integration
- Building responsive and accessible layouts
- Refactoring existing components to match design system

## Design Tokens Reference

### Colors
```scss
$color-primary: #0f172a;        // slate-900 - buttons, text
$color-secondary: #f1f5f9;      // slate-100 - secondary buttons
$color-border: #cbd5e1;         // slate-300 - borders, inputs
$color-destructive: #ef4444;    // red-500 - errors, delete
$color-muted: #64748b;          // slate-500 - muted text
$color-background: #ffffff;     // white
```

### Spacing (4px base unit)
```scss
$spacing-1: 4px;   // xs
$spacing-2: 8px;   // sm  
$spacing-3: 12px;  // 
$spacing-4: 16px;  // md (default padding)
$spacing-6: 24px;  // lg (card padding)
$spacing-8: 32px;  // xl
```

### Typography
```scss
$font-sans: 'Inter', -apple-system, sans-serif;
$font-weight-regular: 400;
$font-weight-medium: 500;     // buttons, labels
$font-weight-semibold: 600;   // titles

// Sizes
$text-xs: 12px;      // small text
$text-sm: 14px;      // buttons, inputs, body
$text-base: 16px;    // input fields
$text-lg: 18px;      // card titles
$text-xl: 20px;      // headings
```

### Border Radius
```scss
$radius-sm: 4px;    // checkbox
$radius-md: 6px;    // button, input (default)
$radius-lg: 8px;    // card
$radius-full: 9999px; // badge, switch
```

### Transitions
```scss
$transition-fast: 150ms;    // hover effects
$transition-normal: 200ms;  // default transitions
$transition-slow: 300ms;    // animations
```

## Component Templates

### Button Component

**TypeScript** (`button.component.ts`):
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-button',
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
  @Input() variant: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' = 'default';
  @Input() size: 'default' | 'sm' | 'lg' = 'default';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() fullWidth: boolean = false;
  
  @Output() clicked = new EventEmitter<MouseEvent>();

  get buttonClasses(): string {
    return `btn btn--${this.variant} btn--${this.size} ${this.fullWidth ? 'btn--full-width' : ''}`.trim();
  }

  onClick(event: MouseEvent): void {
    if (!this.disabled && !this.loading) {
      this.clicked.emit(event);
    }
  }
}
```

**Template** (`button.component.html`):
```html
<button
  [type]="type"
  [disabled]="disabled || loading"
  [class]="buttonClasses"
  (click)="onClick($event)">
  <span *ngIf="loading" class="btn__spinner"></span>
  <ng-content></ng-content>
</button>
```

**SCSS** (`button.component.scss`):
```scss
@import 'src/styles/variables';

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: $spacing-2;
  border-radius: $radius-md;
  font-weight: $font-weight-medium;
  font-size: $text-sm;
  transition: all $transition-fast;
  cursor: pointer;
  border: none;

  &:focus-visible {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  // Variants
  &--default {
    background: $color-primary;
    color: white;
    &:hover:not(:disabled) { background: #1e293b; }
  }

  &--destructive {
    background: $color-destructive;
    color: white;
    &:hover:not(:disabled) { background: #dc2626; }
  }

  &--outline {
    border: 1px solid $color-border;
    background: transparent;
    color: $color-primary;
    &:hover:not(:disabled) { background: #f8fafc; }
  }

  &--secondary {
    background: $color-secondary;
    color: $color-primary;
    &:hover:not(:disabled) { background: #e2e8f0; }
  }

  &--ghost {
    background: transparent;
    &:hover:not(:disabled) { background: $color-secondary; }
  }

  // Sizes
  &--default {
    height: 40px;
    padding: 0 $spacing-4;
  }

  &--sm {
    height: 32px;
    padding: 0 $spacing-3;
    font-size: $text-xs;
  }

  &--lg {
    height: 48px;
    padding: 0 $spacing-6;
    font-size: $text-base;
  }

  &--full-width {
    width: 100%;
  }
}
```

### Input Component with Forms

**TypeScript** (`input.component.ts`):
```typescript
import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputComponent),
    multi: true
  }]
})
export class InputComponent implements ControlValueAccessor {
  @Input() type: 'text' | 'email' | 'password' | 'number' = 'text';
  @Input() label: string = '';
  @Input() placeholder: string = '';
  @Input() error: string = '';
  @Input() helperText: string = '';
  @Input() disabled: boolean = false;
  @Input() required: boolean = false;
  @Input() id: string = `input-${Math.random().toString(36).substr(2, 9)}`;

  value: string = '';
  
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInputChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.value = value;
    this.onChange(value);
  }

  onBlur(): void {
    this.onTouched();
  }
}
```

**Template** (`input.component.html`):
```html
<div class="input-wrapper">
  <label *ngIf="label" [for]="id" class="input-label">
    {{ label }}
    <span *ngIf="required" class="required">*</span>
  </label>

  <input
    [id]="id"
    [type]="type"
    [placeholder]="placeholder"
    [value]="value"
    [disabled]="disabled"
    [class.input--error]="!!error"
    (input)="onInputChange($event)"
    (blur)="onBlur()"
    class="input"
  />

  <p *ngIf="error" class="input-message input-message--error">
    {{ error }}
  </p>
  
  <p *ngIf="helperText && !error" class="input-message input-message--helper">
    {{ helperText }}
  </p>
</div>
```

**SCSS** (`input.component.scss`):
```scss
@import 'src/styles/variables';

.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: $spacing-2;
}

.input-label {
  font-size: $text-sm;
  font-weight: $font-weight-medium;
  color: $color-primary;
  
  .required {
    color: $color-destructive;
  }
}

.input {
  width: 100%;
  height: 40px;
  padding: 0 $spacing-3;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  font-size: $text-base;
  transition: border-color $transition-fast;

  &::placeholder {
    color: $color-muted;
  }

  &:focus {
    outline: none;
    border-color: $color-primary;
    box-shadow: 0 0 0 2px rgba($color-primary, 0.1);
  }

  &:disabled {
    background: $color-secondary;
    opacity: 0.6;
    cursor: not-allowed;
  }

  &--error {
    border-color: $color-destructive;
  }
}

.input-message {
  font-size: $text-sm;
  
  &--error {
    color: $color-destructive;
  }
  
  &--helper {
    color: $color-muted;
  }
}
```

### Card Component

**TypeScript** (`card.component.ts`):
```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<ng-content></ng-content>',
  styleUrls: ['./card.component.scss']
})
export class CardComponent {}

@Component({
  selector: 'app-card-header',
  template: '<ng-content></ng-content>',
  styleUrls: ['./card.component.scss']
})
export class CardHeaderComponent {}

@Component({
  selector: 'app-card-title',
  template: '<ng-content></ng-content>',
  styleUrls: ['./card.component.scss']
})
export class CardTitleComponent {}

@Component({
  selector: 'app-card-content',
  template: '<ng-content></ng-content>',
  styleUrls: ['./card.component.scss']
})
export class CardContentComponent {}

@Component({
  selector: 'app-card-footer',
  template: '<ng-content></ng-content>',
  styleUrls: ['./card.component.scss']
})
export class CardFooterComponent {}
```

**SCSS** (`card.component.scss`):
```scss
@import 'src/styles/variables';

app-card {
  display: block;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
  background: white;
}

app-card-header {
  display: flex;
  flex-direction: column;
  gap: $spacing-1;
  padding: $spacing-6 $spacing-6 $spacing-4;
}

app-card-title {
  font-size: $text-lg;
  font-weight: $font-weight-semibold;
  color: $color-primary;
}

app-card-content {
  display: block;
  padding: 0 $spacing-6 $spacing-6;
}

app-card-footer {
  display: flex;
  gap: $spacing-2;
  padding: $spacing-4 $spacing-6 $spacing-6;
  border-top: 1px solid $color-border;
}
```

## File Structure Pattern

Always follow this structure:
```
src/app/shared/components/ui/
├── button/
│   ├── button.component.ts
│   ├── button.component.scss
│   ├── button.component.html
│   └── button.component.spec.ts
├── input/
├── card/
├── checkbox/
└── ...
```

## Best Practices

### 1. Always Use ControlValueAccessor for Form Controls
```typescript
providers: [{
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => YourComponent),
  multi: true
}]
```

### 2. Use SCSS Variables, Not Hardcoded Values
```scss
// ✅ Good
padding: $spacing-4;
color: $color-primary;

// ❌ Bad  
padding: 16px;
color: #0f172a;
```

### 3. TypeScript Types for Props
```typescript
// ✅ Good
@Input() variant: 'default' | 'outline' | 'destructive' = 'default';

// ❌ Bad
@Input() variant: string = 'default';
```

### 4. Accessibility Attributes
```html
<!-- ✅ Good -->
<button 
  [attr.aria-label]="ariaLabel"
  [attr.aria-disabled]="disabled">

<!-- ❌ Bad -->
<div (click)="onClick()">Click me</div>
```

### 5. Focus Indicators
```scss
&:focus-visible {
  outline: 2px solid $color-primary;
  outline-offset: 2px;
}
```

## Common Patterns

### Form Validation Helper
```typescript
getErrorMessage(field: string): string {
  const control = this.form.get(field);
  if (!control?.touched || !control?.errors) return '';
  
  const errors = control.errors;
  if (errors['required']) return 'This field is required';
  if (errors['email']) return 'Invalid email address';
  if (errors['minlength']) {
    return `Minimum ${errors['minlength'].requiredLength} characters`;
  }
  return 'Invalid value';
}
```

### Loading State with Signals (Angular 16+)
```typescript
import { signal } from '@angular/core';

export class MyComponent {
  isLoading = signal(false);

  async submit() {
    this.isLoading.set(true);
    try {
      await this.api.save();
    } finally {
      this.isLoading.set(false);
    }
  }
}
```

### Responsive Service
```typescript
@Injectable({ providedIn: 'root' })
export class ResponsiveService {
  breakpoint$ = fromEvent(window, 'resize').pipe(
    startWith(null),
    map(() => this.getCurrentBreakpoint())
  );

  getCurrentBreakpoint(): 'mobile' | 'tablet' | 'desktop' {
    const width = window.innerWidth;
    if (width >= 1024) return 'desktop';
    if (width >= 768) return 'tablet';
    return 'mobile';
  }
}
```

## Usage Examples

### Login Form
```typescript
@Component({
  selector: 'app-login',
  template: `
    <app-card>
      <app-card-header>
        <app-card-title>Welcome Back</app-card-title>
      </app-card-header>
      <app-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <app-input
            formControlName="email"
            type="email"
            label="Email"
            placeholder="you@example.com"
            [error]="getError('email')">
          </app-input>
          
          <app-input
            formControlName="password"
            type="password"
            label="Password"
            [error]="getError('password')">
          </app-input>
          
          <app-button type="submit" [loading]="isLoading()">
            Sign In
          </app-button>
        </form>
      </app-card-content>
    </app-card>
  `
})
export class LoginComponent {
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });
  
  isLoading = signal(false);
}
```

### Dashboard Layout
```html
<div class="dashboard">
  <aside class="sidebar">
    <!-- Navigation -->
  </aside>
  
  <main class="content">
    <header class="header">
      <h1>Dashboard</h1>
      <app-button variant="outline">Settings</app-button>
    </header>
    
    <div class="grid">
      <app-card>
        <app-card-header>
          <app-card-title>Stats</app-card-title>
        </app-card-header>
        <app-card-content>
          <!-- Stats content -->
        </app-card-content>
      </app-card>
    </div>
  </main>
</div>
```

## Accessibility Checklist

When creating components, ensure:
- [ ] Semantic HTML used (`<button>`, `<input>`, `<label>`)
- [ ] ARIA labels present where needed
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] Focus indicators visible (`:focus-visible`)
- [ ] Color contrast ≥ 4.5:1 for text
- [ ] Form errors announced (`role="alert"`)
- [ ] Disabled states communicated (`aria-disabled`)

## Module Setup

```typescript
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    ButtonComponent,
    InputComponent,
    CardComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CardContentComponent,
    CardFooterComponent,
    // ... other components
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  exports: [
    ButtonComponent,
    InputComponent,
    CardComponent,
    // ... other components
  ]
})
export class UiModule { }
```

## References

- Figma Design System: https://www.figma.com/design/gIEJmBrCyWxZrqWaGYToDU/-shadcn-ui---Design-System--Community-
- Angular Docs: https://angular.io/docs
- WCAG Guidelines: https://www.w3.org/WAI/WCAG21/quickref/
