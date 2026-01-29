# shadcn/ui Design System Rules для Angular

## 📋 Обзор
Это comprehensive руководство по имплементации shadcn/ui дизайн-системы в Angular проектах. Документ содержит все необходимые спецификации, примеры кода и best practices для Angular.

**Figma File**: [shadcn/ui Design System](https://www.figma.com/design/gIEJmBrCyWxZrqWaGYToDU/-shadcn-ui---Design-System--Community-)

---

## 🎨 Design Tokens

### Настройка в Angular

#### 1. SCSS Variables (`src/styles/_variables.scss`)

```scss
// Colors - Slate Scale
$slate-50: #f8fafc;
$slate-100: #f1f5f9;
$slate-200: #e2e8f0;
$slate-300: #cbd5e1;
$slate-400: #94a3b8;
$slate-500: #64748b;
$slate-600: #475569;
$slate-700: #334155;
$slate-800: #1e293b;
$slate-900: #0f172a;
$slate-950: #020617;

// Semantic Colors
$color-primary: $slate-900;
$color-primary-foreground: #ffffff;
$color-secondary: $slate-100;
$color-secondary-foreground: $slate-900;
$color-muted: $slate-100;
$color-muted-foreground: $slate-500;
$color-border: $slate-200;
$color-input-border: $slate-300;
$color-background: #ffffff;
$color-foreground: $slate-900;
$color-destructive: #ef4444;
$color-destructive-foreground: #ffffff;

// Typography
$font-family-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;

$font-weight-regular: 400;
$font-weight-medium: 500;
$font-weight-semibold: 600;
$font-weight-bold: 700;

// Type Scale
$text-display: 36px;
$text-h1: 32px;
$text-h2: 24px;
$text-h3: 20px;
$text-h4: 18px;
$text-body-large: 16px;
$text-body-medium: 14px;
$text-body-small: 14px;

// Line Heights
$line-height-display: 44px;
$line-height-h1: 40px;
$line-height-h2: 32px;
$line-height-h3: 28px;
$line-height-h4: 28px;
$line-height-body-large: 24px;
$line-height-body-medium: 24px;
$line-height-body-small: 20px;

// Spacing Scale
$spacing-0: 0;
$spacing-1: 4px;
$spacing-2: 8px;
$spacing-3: 12px;
$spacing-4: 16px;
$spacing-5: 20px;
$spacing-6: 24px;
$spacing-8: 32px;
$spacing-10: 40px;
$spacing-12: 48px;
$spacing-16: 64px;
$spacing-20: 80px;

// Border Radius
$radius-sm: 4px;
$radius-md: 6px;
$radius-lg: 8px;
$radius-xl: 12px;
$radius-full: 9999px;

// Shadows
$shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
$shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
$shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
$shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);

// Transitions
$transition-fast: 150ms;
$transition-normal: 200ms;
$transition-slow: 300ms;
$transition-slower: 500ms;

$ease-in: cubic-bezier(0.4, 0, 1, 1);
$ease-out: cubic-bezier(0, 0, 0.2, 1);
$ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
```

#### 2. CSS Custom Properties (`src/styles.scss`)

```scss
:root {
  // Colors
  --color-primary: #{$color-primary};
  --color-primary-foreground: #{$color-primary-foreground};
  --color-secondary: #{$color-secondary};
  --color-secondary-foreground: #{$color-secondary-foreground};
  --color-muted: #{$color-muted};
  --color-muted-foreground: #{$color-muted-foreground};
  --color-border: #{$color-border};
  --color-input-border: #{$color-input-border};
  --color-background: #{$color-background};
  --color-foreground: #{$color-foreground};
  --color-destructive: #{$color-destructive};
  --color-destructive-foreground: #{$color-destructive-foreground};

  // Typography
  --font-sans: #{$font-family-sans};
  
  // Spacing
  --spacing-4: #{$spacing-4};
  --spacing-6: #{$spacing-6};
  --spacing-8: #{$spacing-8};
  
  // Border Radius
  --radius-sm: #{$radius-sm};
  --radius-md: #{$radius-md};
  --radius-lg: #{$radius-lg};
  
  // Shadows
  --shadow-sm: #{$shadow-sm};
  --shadow-md: #{$shadow-md};
  --shadow-lg: #{$shadow-lg};
}
```

#### 3. TypeScript Token Service (`src/app/core/services/design-tokens.service.ts`)

```typescript
import { Injectable } from '@angular/core';

export interface DesignTokens {
  colors: {
    primary: string;
    secondary: string;
    border: string;
    muted: string;
    destructive: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  radius: {
    sm: string;
    md: string;
    lg: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DesignTokensService {
  private tokens: DesignTokens = {
    colors: {
      primary: '#0f172a',
      secondary: '#f1f5f9',
      border: '#cbd5e1',
      muted: '#64748b',
      destructive: '#ef4444'
    },
    spacing: {
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px'
    },
    radius: {
      sm: '4px',
      md: '6px',
      lg: '8px'
    }
  };

  getTokens(): DesignTokens {
    return this.tokens;
  }

  getColor(name: keyof DesignTokens['colors']): string {
    return this.tokens.colors[name];
  }

  getSpacing(size: keyof DesignTokens['spacing']): string {
    return this.tokens.spacing[size];
  }

  getRadius(size: keyof DesignTokens['radius']): string {
    return this.tokens.radius[size];
  }
}
```

---

## 🧩 Angular Component Architecture

### Структура компонентов

```
src/app/
├── shared/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button/
│   │   │   │   ├── button.component.ts
│   │   │   │   ├── button.component.scss
│   │   │   │   ├── button.component.html
│   │   │   │   └── button.component.spec.ts
│   │   │   ├── input/
│   │   │   ├── card/
│   │   │   ├── dialog/
│   │   │   └── ...
│   │   └── ...
│   ├── directives/
│   ├── pipes/
│   └── ui.module.ts
└── core/
    └── services/
        └── design-tokens.service.ts
```

---

## 🔘 Button Component

### Component TypeScript (`button.component.ts`)

```typescript
import { Component, Input, Output, EventEmitter, HostBinding } from '@angular/core';

export type ButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

@Component({
  selector: 'app-button',
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
  @Input() variant: ButtonVariant = 'default';
  @Input() size: ButtonSize = 'default';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() fullWidth: boolean = false;
  
  @Output() clicked = new EventEmitter<MouseEvent>();

  @HostBinding('class') get hostClasses(): string {
    return `btn btn--${this.variant} btn--${this.size} ${this.fullWidth ? 'btn--full-width' : ''}`.trim();
  }

  onClick(event: MouseEvent): void {
    if (!this.disabled && !this.loading) {
      this.clicked.emit(event);
    }
  }
}
```

### Component Template (`button.component.html`)

```html
<button
  [type]="type"
  [disabled]="disabled || loading"
  [class.loading]="loading"
  (click)="onClick($event)"
>
  <span class="btn__icon" *ngIf="loading">
    <svg class="spinner" width="16" height="16" viewBox="0 0 24 24">
      <circle class="spinner-circle" cx="12" cy="12" r="10" />
    </svg>
  </span>
  <span class="btn__content">
    <ng-content></ng-content>
  </span>
</button>
```

### Component Styles (`button.component.scss`)

```scss
@import 'src/styles/variables';

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-md;
  font-family: $font-family-sans;
  font-weight: $font-weight-medium;
  transition: background-color $transition-fast $ease-out,
              color $transition-fast $ease-out,
              border-color $transition-fast $ease-out,
              opacity $transition-fast $ease-out;
  cursor: pointer;
  border: none;
  outline: none;
  position: relative;

  &:focus-visible {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
    pointer-events: none;
  }

  // Variants
  &--default {
    background-color: $color-primary;
    color: $color-primary-foreground;

    &:hover:not(:disabled) {
      background-color: $slate-800;
    }

    &:active:not(:disabled) {
      background-color: $slate-700;
    }
  }

  &--destructive {
    background-color: $color-destructive;
    color: $color-destructive-foreground;

    &:hover:not(:disabled) {
      background-color: #dc2626;
    }
  }

  &--outline {
    background-color: transparent;
    border: 1px solid $color-input-border;
    color: $color-foreground;

    &:hover:not(:disabled) {
      background-color: $slate-50;
    }
  }

  &--secondary {
    background-color: $color-secondary;
    color: $color-secondary-foreground;

    &:hover:not(:disabled) {
      background-color: $slate-200;
    }
  }

  &--ghost {
    background-color: transparent;
    color: $color-foreground;

    &:hover:not(:disabled) {
      background-color: $slate-100;
    }
  }

  &--link {
    background-color: transparent;
    color: $color-primary;
    text-decoration: underline;
    text-underline-offset: 4px;

    &:hover:not(:disabled) {
      text-decoration: none;
    }
  }

  // Sizes
  &--default {
    height: 40px;
    padding: $spacing-2 $spacing-4;
    font-size: $text-body-medium;
    line-height: $line-height-body-medium;
  }

  &--sm {
    height: 32px;
    padding: 4px $spacing-3;
    font-size: 12px;
    line-height: 16px;
  }

  &--lg {
    height: 48px;
    padding: $spacing-3 $spacing-6;
    font-size: $text-body-large;
    line-height: $line-height-body-large;
  }

  &--icon {
    width: 40px;
    height: 40px;
    padding: $spacing-2;

    .btn__content {
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  &--full-width {
    width: 100%;
  }

  // Loading state
  &.loading {
    pointer-events: none;
    
    .btn__icon {
      margin-right: $spacing-2;
    }
  }

  .btn__content {
    display: inline-flex;
    align-items: center;
    gap: $spacing-2;
  }
}

// Spinner animation
.spinner {
  animation: rotate 1s linear infinite;
}

.spinner-circle {
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  fill: none;
  stroke-dasharray: 50;
  stroke-dashoffset: 25;
  animation: dash 1.5s ease-in-out infinite;
}

@keyframes rotate {
  100% {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  0% {
    stroke-dasharray: 1, 150;
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -35;
  }
  100% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -124;
  }
}
```

### Usage Example

```typescript
// В вашем компоненте
@Component({
  selector: 'app-example',
  template: `
    <app-button 
      variant="default" 
      size="default"
      (clicked)="onSubmit()">
      Submit
    </app-button>

    <app-button 
      variant="outline" 
      [disabled]="isDisabled">
      Cancel
    </app-button>

    <app-button 
      variant="destructive"
      [loading]="isLoading"
      (clicked)="onDelete()">
      Delete
    </app-button>
  `
})
export class ExampleComponent {
  isDisabled = false;
  isLoading = false;

  onSubmit() {
    console.log('Submitted');
  }

  onDelete() {
    this.isLoading = true;
    // API call
  }
}
```

---

## 📝 Input Component

### Component TypeScript (`input.component.ts`)

```typescript
import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ]
})
export class InputComponent implements ControlValueAccessor {
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'search' = 'text';
  @Input() placeholder: string = '';
  @Input() label: string = '';
  @Input() helperText: string = '';
  @Input() error: string = '';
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
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.onChange(this.value);
  }

  onBlur(): void {
    this.onTouched();
  }

  get hasError(): boolean {
    return !!this.error;
  }
}
```

### Component Template (`input.component.html`)

```html
<div class="input-wrapper">
  <label 
    *ngIf="label" 
    [for]="id" 
    class="input-label"
    [class.input-label--required]="required">
    {{ label }}
    <span *ngIf="required" class="input-label__required">*</span>
  </label>

  <div class="input-container">
    <input
      [id]="id"
      [type]="type"
      [placeholder]="placeholder"
      [value]="value"
      [disabled]="disabled"
      [required]="required"
      [class.input--error]="hasError"
      [attr.aria-invalid]="hasError"
      [attr.aria-describedby]="hasError ? id + '-error' : (helperText ? id + '-helper' : null)"
      (input)="onInputChange($event)"
      (blur)="onBlur()"
      class="input"
    />
  </div>

  <p 
    *ngIf="error" 
    [id]="id + '-error'" 
    class="input-message input-message--error"
    role="alert">
    {{ error }}
  </p>

  <p 
    *ngIf="helperText && !error" 
    [id]="id + '-helper'" 
    class="input-message input-message--helper">
    {{ helperText }}
  </p>
</div>
```

### Component Styles (`input.component.scss`)

```scss
@import 'src/styles/variables';

.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: $spacing-2;
}

.input-label {
  font-size: $text-body-medium;
  font-weight: $font-weight-medium;
  color: $color-foreground;
  line-height: $line-height-body-small;

  &__required {
    color: $color-destructive;
    margin-left: 2px;
  }
}

.input-container {
  position: relative;
}

.input {
  display: flex;
  width: 100%;
  height: 40px;
  padding: $spacing-2 $spacing-3;
  border: 1px solid $color-input-border;
  border-radius: $radius-md;
  background-color: $color-background;
  font-size: $text-body-large;
  line-height: $line-height-body-large;
  color: $color-foreground;
  transition: border-color $transition-fast $ease-out,
              box-shadow $transition-fast $ease-out;

  &::placeholder {
    color: $slate-400;
  }

  &:focus {
    outline: none;
    border-color: $color-primary;
    box-shadow: 0 0 0 2px rgba($color-primary, 0.1);
  }

  &:disabled {
    background-color: $slate-50;
    opacity: 0.6;
    cursor: not-allowed;
  }

  &--error {
    border-color: $color-destructive;

    &:focus {
      border-color: $color-destructive;
      box-shadow: 0 0 0 2px rgba($color-destructive, 0.1);
    }
  }
}

.input-message {
  font-size: $text-body-small;
  line-height: $line-height-body-small;
  margin: 0;

  &--error {
    color: $color-destructive;
  }

  &--helper {
    color: $color-muted-foreground;
  }
}
```

### Usage with Reactive Forms

```typescript
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-form-example',
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <app-input
        formControlName="email"
        type="email"
        label="Email"
        placeholder="you@example.com"
        helperText="We'll never share your email"
        [error]="getErrorMessage('email')"
        [required]="true">
      </app-input>

      <app-input
        formControlName="password"
        type="password"
        label="Password"
        placeholder="Enter your password"
        [error]="getErrorMessage('password')"
        [required]="true">
      </app-input>

      <app-button type="submit" [disabled]="form.invalid">
        Submit
      </app-button>
    </form>
  `
})
export class FormExampleComponent implements OnInit {
  form!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required';
    }
    if (control.errors['email']) {
      return 'Please enter a valid email';
    }
    if (control.errors['minlength']) {
      const minLength = control.errors['minlength'].requiredLength;
      return `Must be at least ${minLength} characters`;
    }
    return '';
  }

  onSubmit() {
    if (this.form.valid) {
      console.log(this.form.value);
    }
  }
}
```

---

## 🃏 Card Component

### Component TypeScript (`card.component.ts`)

```typescript
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<ng-content></ng-content>',
  styleUrls: ['./card.component.scss']
})
export class CardComponent {
  @Input() shadow: boolean = false;
}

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
  selector: 'app-card-description',
  template: '<ng-content></ng-content>',
  styleUrls: ['./card.component.scss']
})
export class CardDescriptionComponent {}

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

### Component Styles (`card.component.scss`)

```scss
@import 'src/styles/variables';

app-card {
  display: block;
  border-radius: $radius-lg;
  border: 1px solid $color-border;
  background-color: $color-background;

  &[shadow] {
    box-shadow: $shadow-sm;
  }
}

app-card-header {
  display: flex;
  flex-direction: column;
  gap: $spacing-1;
  padding: $spacing-6 $spacing-6 $spacing-4;
}

app-card-title {
  display: block;
  font-size: $text-h4;
  line-height: $line-height-h4;
  font-weight: $font-weight-semibold;
  color: $color-foreground;
}

app-card-description {
  display: block;
  font-size: $text-body-small;
  line-height: $line-height-body-small;
  color: $color-muted-foreground;
}

app-card-content {
  display: block;
  padding: 0 $spacing-6 $spacing-6;
}

app-card-footer {
  display: flex;
  align-items: center;
  padding: $spacing-4 $spacing-6 $spacing-6;
  border-top: 1px solid $color-border;
  margin-top: auto;
}
```

### Usage Example

```html
<app-card [shadow]="true">
  <app-card-header>
    <app-card-title>Card Title</app-card-title>
    <app-card-description>Card description goes here</app-card-description>
  </app-card-header>
  
  <app-card-content>
    <p>Card content with some text and components.</p>
  </app-card-content>
  
  <app-card-footer>
    <app-button variant="outline">Cancel</app-button>
    <app-button>Confirm</app-button>
  </app-card-footer>
</app-card>
```

---

## 🗨️ Dialog Component

### Dialog Service (`dialog.service.ts`)

```typescript
import { Injectable, ComponentRef, ViewContainerRef, Type } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface DialogConfig {
  title?: string;
  description?: string;
  closeButton?: boolean;
  backdrop?: boolean;
  width?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DialogService {
  private dialogSubject = new Subject<{ component: Type<any>, config: DialogConfig }>();

  open<T>(component: Type<T>, config: DialogConfig = {}): Observable<any> {
    this.dialogSubject.next({ component, config });
    return new Subject(); // Return observable for close event
  }

  close(): void {
    // Emit close event
  }
}
```

### Dialog Component (`dialog.component.ts`)

```typescript
import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';

@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.scss']
})
export class DialogComponent {
  @Input() open: boolean = false;
  @Input() title: string = '';
  @Input() description: string = '';
  @Input() closeButton: boolean = true;
  @Input() backdrop: boolean = true;
  @Input() width: string = '500px';

  @Output() openChange = new EventEmitter<boolean>();
  @Output() closed = new EventEmitter<void>();

  close(): void {
    this.open = false;
    this.openChange.emit(false);
    this.closed.emit();
  }

  onBackdropClick(): void {
    if (this.backdrop) {
      this.close();
    }
  }

  onContentClick(event: Event): void {
    event.stopPropagation();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.open) {
      this.close();
    }
  }
}
```

### Dialog Template (`dialog.component.html`)

```html
<div 
  class="dialog-overlay" 
  *ngIf="open"
  (click)="onBackdropClick()"
  [@fadeIn]>
  
  <div 
    class="dialog-content" 
    [style.max-width]="width"
    (click)="onContentClick($event)"
    [@slideIn]>
    
    <!-- Close Button -->
    <button 
      *ngIf="closeButton"
      class="dialog-close"
      (click)="close()"
      aria-label="Close dialog">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>

    <!-- Header -->
    <div class="dialog-header" *ngIf="title || description">
      <h2 *ngIf="title" class="dialog-title">{{ title }}</h2>
      <p *ngIf="description" class="dialog-description">{{ description }}</p>
    </div>

    <!-- Content -->
    <div class="dialog-body">
      <ng-content></ng-content>
    </div>
  </div>
</div>
```

### Dialog Styles (`dialog.component.scss`)

```scss
@import 'src/styles/variables';

.dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-4;
}

.dialog-content {
  position: relative;
  width: 100%;
  max-height: calc(100vh - #{$spacing-8});
  background-color: $color-background;
  border-radius: $radius-xl;
  box-shadow: $shadow-xl;
  padding: $spacing-6;
  overflow-y: auto;
}

.dialog-close {
  position: absolute;
  top: $spacing-4;
  right: $spacing-4;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: $color-muted-foreground;
  cursor: pointer;
  border-radius: $radius-sm;
  transition: background-color $transition-fast $ease-out,
              color $transition-fast $ease-out;

  &:hover {
    background-color: $slate-100;
    color: $color-foreground;
  }

  &:focus-visible {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
  }
}

.dialog-header {
  margin-bottom: $spacing-4;
}

.dialog-title {
  font-size: $text-h4;
  line-height: $line-height-h4;
  font-weight: $font-weight-semibold;
  color: $color-foreground;
  margin: 0 0 $spacing-2 0;
}

.dialog-description {
  font-size: $text-body-small;
  line-height: $line-height-body-small;
  color: $color-muted-foreground;
  margin: 0;
}

.dialog-body {
  // Content styles
}
```

### Dialog Animations (`dialog.animations.ts`)

```typescript
import { trigger, transition, style, animate } from '@angular/animations';

export const dialogAnimations = [
  trigger('fadeIn', [
    transition(':enter', [
      style({ opacity: 0 }),
      animate('200ms ease-out', style({ opacity: 1 }))
    ]),
    transition(':leave', [
      animate('150ms ease-in', style({ opacity: 0 }))
    ])
  ]),
  trigger('slideIn', [
    transition(':enter', [
      style({ transform: 'scale(0.95)', opacity: 0 }),
      animate('200ms ease-out', style({ transform: 'scale(1)', opacity: 1 }))
    ]),
    transition(':leave', [
      animate('150ms ease-in', style({ transform: 'scale(0.95)', opacity: 0 }))
    ])
  ])
];
```

### Usage Example

```typescript
@Component({
  selector: 'app-example',
  template: `
    <app-button (clicked)="dialogOpen = true">
      Open Dialog
    </app-button>

    <app-dialog
      [(open)]="dialogOpen"
      title="Confirm Action"
      description="Are you sure you want to proceed?"
      (closed)="onDialogClose()">
      
      <p>This action cannot be undone.</p>
      
      <div style="display: flex; gap: 8px; margin-top: 24px;">
        <app-button variant="outline" (clicked)="dialogOpen = false">
          Cancel
        </app-button>
        <app-button variant="destructive" (clicked)="confirmAction()">
          Confirm
        </app-button>
      </div>
    </app-dialog>
  `
})
export class ExampleComponent {
  dialogOpen = false;

  onDialogClose() {
    console.log('Dialog closed');
  }

  confirmAction() {
    console.log('Action confirmed');
    this.dialogOpen = false;
  }
}
```

---

## 📦 UI Module Setup

### ui.module.ts

```typescript
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Components
import { ButtonComponent } from './components/button/button.component';
import { InputComponent } from './components/input/input.component';
import { 
  CardComponent,
  CardHeaderComponent,
  CardTitleComponent,
  CardDescriptionComponent,
  CardContentComponent,
  CardFooterComponent
} from './components/card/card.component';
import { DialogComponent } from './components/dialog/dialog.component';
// ... import other components

const COMPONENTS = [
  ButtonComponent,
  InputComponent,
  CardComponent,
  CardHeaderComponent,
  CardTitleComponent,
  CardDescriptionComponent,
  CardContentComponent,
  CardFooterComponent,
  DialogComponent,
  // ... other components
];

@NgModule({
  declarations: [...COMPONENTS],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [...COMPONENTS]
})
export class UiModule { }
```

---

## ✅ Checklist для Angular компонентов

### Перед разработкой:
- [ ] Изучить спецификацию из Figma
- [ ] Определить все варианты и состояния
- [ ] Проверить accessibility требования
- [ ] Спланировать структуру компонента

### Во время разработки:
- [ ] Использовать design tokens из `_variables.scss`
- [ ] Реализовать ControlValueAccessor для form controls
- [ ] Добавить все variants через @Input
- [ ] Реализовать все интерактивные состояния
- [ ] Добавить ARIA атрибуты
- [ ] Создать анимации через Angular Animations API
- [ ] Написать юнит-тесты

### После разработки:
- [ ] Проверить keyboard navigation
- [ ] Протестировать с screen reader
- [ ] Верифицировать против Figma дизайна
- [ ] Проверить performance
- [ ] Документировать использование

---

## 🎯 Best Practices для Angular

### 1. Используйте строгую типизацию
```typescript
// ✅ Good
export type ButtonVariant = 'default' | 'outline' | 'destructive';

@Input() variant: ButtonVariant = 'default';

// ❌ Bad
@Input() variant: string = 'default';
```

### 2. Реализуйте ControlValueAccessor для form controls
```typescript
@Component({
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputComponent),
    multi: true
  }]
})
export class InputComponent implements ControlValueAccessor {
  // Implementation
}
```

### 3. Используйте OnPush Change Detection
```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ButtonComponent { }
```

### 4. Создавайте переиспользуемые директивы
```typescript
@Directive({
  selector: '[appFocusVisible]'
})
export class FocusVisibleDirective {
  @HostBinding('class.focus-visible') isFocused = false;

  @HostListener('focus')
  onFocus() {
    this.isFocused = true;
  }

  @HostListener('blur')
  onBlur() {
    this.isFocused = false;
  }
}
```

### 5. Используйте Angular Animations
```typescript
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms', style({ opacity: 1 }))
      ])
    ])
  ]
})
```

---

## 📱 Responsive Design в Angular

### Responsive Service

```typescript
import { Injectable } from '@angular/core';
import { Observable, fromEvent, map, startWith } from 'rxjs';

export enum Breakpoint {
  XS = 'xs',
  SM = 'sm',
  MD = 'md',
  LG = 'lg',
  XL = 'xl'
}

@Injectable({
  providedIn: 'root'
})
export class ResponsiveService {
  private breakpoints = {
    xs: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280
  };

  currentBreakpoint$: Observable<Breakpoint> = fromEvent(window, 'resize').pipe(
    startWith(null),
    map(() => this.getCurrentBreakpoint())
  );

  private getCurrentBreakpoint(): Breakpoint {
    const width = window.innerWidth;
    
    if (width >= this.breakpoints.xl) return Breakpoint.XL;
    if (width >= this.breakpoints.lg) return Breakpoint.LG;
    if (width >= this.breakpoints.md) return Breakpoint.MD;
    if (width >= this.breakpoints.sm) return Breakpoint.SM;
    return Breakpoint.XS;
  }

  isBreakpoint(breakpoint: Breakpoint): boolean {
    return this.getCurrentBreakpoint() === breakpoint;
  }

  isBreakpointOrLarger(breakpoint: Breakpoint): boolean {
    const current = this.getCurrentBreakpoint();
    const order = [Breakpoint.XS, Breakpoint.SM, Breakpoint.MD, Breakpoint.LG, Breakpoint.XL];
    return order.indexOf(current) >= order.indexOf(breakpoint);
  }
}
```

### Usage

```typescript
@Component({
  selector: 'app-responsive-example',
  template: `
    <div [class.mobile-layout]="!(isDesktop$ | async)">
      <ng-container *ngIf="isDesktop$ | async; else mobileView">
        <!-- Desktop view -->
      </ng-container>

      <ng-template #mobileView>
        <!-- Mobile view -->
      </ng-template>
    </div>
  `
})
export class ResponsiveExampleComponent {
  isDesktop$: Observable<boolean>;

  constructor(private responsive: ResponsiveService) {
    this.isDesktop$ = this.responsive.currentBreakpoint$.pipe(
      map(bp => [Breakpoint.LG, Breakpoint.XL].includes(bp))
    );
  }
}
```

---

## ☑️ Checkbox Component

### Component TypeScript (`checkbox.component.ts`)

```typescript
import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrls: ['./checkbox.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CheckboxComponent),
    multi: true
  }]
})
export class CheckboxComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() disabled: boolean = false;
  @Input() id: string = `checkbox-${Math.random().toString(36).substr(2, 9)}`;

  checked: boolean = false;

  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: boolean): void {
    this.checked = value || false;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggle(): void {
    if (!this.disabled) {
      this.checked = !this.checked;
      this.onChange(this.checked);
      this.onTouched();
    }
  }
}
```

### Component Template (`checkbox.component.html`)

```html
<div class="checkbox-wrapper">
  <input
    type="checkbox"
    [id]="id"
    [checked]="checked"
    [disabled]="disabled"
    (change)="toggle()"
    class="checkbox-input"
  />
  <label [for]="id" class="checkbox-label">
    <span class="checkbox-box">
      <svg 
        *ngIf="checked" 
        width="12" 
        height="12" 
        viewBox="0 0 12 12"
        class="checkbox-icon">
        <polyline points="1.5 6 4.5 9 10.5 3" stroke="currentColor" stroke-width="2" fill="none" />
      </svg>
    </span>
    <span *ngIf="label" class="checkbox-text">{{ label }}</span>
  </label>
</div>
```

### Component Styles (`checkbox.component.scss`)

```scss
@import 'src/styles/variables';

.checkbox-wrapper {
  display: inline-flex;
  align-items: center;
  position: relative;
}

.checkbox-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;

  &:focus-visible + .checkbox-label .checkbox-box {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
  }
}

.checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: $spacing-2;
  cursor: pointer;
  user-select: none;

  &:has(input:disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.checkbox-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 2px solid $color-input-border;
  border-radius: $radius-sm;
  background-color: $color-background;
  transition: background-color $transition-fast $ease-out,
              border-color $transition-fast $ease-out;

  .checkbox-input:checked + .checkbox-label & {
    background-color: $color-primary;
    border-color: $color-primary;
  }

  .checkbox-input:disabled + .checkbox-label & {
    background-color: $slate-100;
  }
}

.checkbox-icon {
  color: $color-primary-foreground;
}

.checkbox-text {
  font-size: $text-body-small;
  line-height: $line-height-body-small;
  color: $color-foreground;
}
```

---

## 🔘 Radio Button Component

### Component TypeScript (`radio.component.ts`)

```typescript
import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-radio',
  templateUrl: './radio.component.html',
  styleUrls: ['./radio.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => RadioComponent),
    multi: true
  }]
})
export class RadioComponent implements ControlValueAccessor {
  @Input() value: any;
  @Input() label: string = '';
  @Input() name: string = '';
  @Input() disabled: boolean = false;
  @Input() id: string = `radio-${Math.random().toString(36).substr(2, 9)}`;

  selectedValue: any;

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  get isChecked(): boolean {
    return this.selectedValue === this.value;
  }

  writeValue(value: any): void {
    this.selectedValue = value;
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  select(): void {
    if (!this.disabled) {
      this.selectedValue = this.value;
      this.onChange(this.value);
      this.onTouched();
    }
  }
}
```

### Radio Group Component (`radio-group.component.ts`)

```typescript
import { Component, Input, ContentChildren, QueryList, AfterContentInit } from '@angular/core';
import { RadioComponent } from './radio.component';

@Component({
  selector: 'app-radio-group',
  template: `
    <div class="radio-group" role="radiogroup">
      <ng-content></ng-content>
    </div>
  `,
  styleUrls: ['./radio.component.scss']
})
export class RadioGroupComponent implements AfterContentInit {
  @Input() name: string = `radio-group-${Math.random().toString(36).substr(2, 9)}`;
  @ContentChildren(RadioComponent) radios!: QueryList<RadioComponent>;

  ngAfterContentInit() {
    this.radios.forEach(radio => {
      radio.name = this.name;
    });
  }
}
```

### Component Template (`radio.component.html`)

```html
<div class="radio-wrapper">
  <input
    type="radio"
    [id]="id"
    [name]="name"
    [value]="value"
    [checked]="isChecked"
    [disabled]="disabled"
    (change)="select()"
    class="radio-input"
  />
  <label [for]="id" class="radio-label">
    <span class="radio-circle">
      <span *ngIf="isChecked" class="radio-dot"></span>
    </span>
    <span *ngIf="label" class="radio-text">{{ label }}</span>
  </label>
</div>
```

### Component Styles (`radio.component.scss`)

```scss
@import 'src/styles/variables';

.radio-group {
  display: flex;
  flex-direction: column;
  gap: $spacing-3;
}

.radio-wrapper {
  display: inline-flex;
  align-items: center;
  position: relative;
}

.radio-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;

  &:focus-visible + .radio-label .radio-circle {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
  }
}

.radio-label {
  display: inline-flex;
  align-items: center;
  gap: $spacing-2;
  cursor: pointer;
  user-select: none;

  &:has(input:disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.radio-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 2px solid $color-input-border;
  border-radius: $radius-full;
  background-color: $color-background;
  transition: border-color $transition-fast $ease-out;

  .radio-input:checked + .radio-label & {
    border-color: $color-primary;
  }
}

.radio-dot {
  width: 6px;
  height: 6px;
  border-radius: $radius-full;
  background-color: $color-primary;
}

.radio-text {
  font-size: $text-body-small;
  line-height: $line-height-body-small;
  color: $color-foreground;
}
```

### Usage Example

```html
<app-radio-group name="plan">
  <app-radio value="free" label="Free Plan"></app-radio>
  <app-radio value="pro" label="Pro Plan"></app-radio>
  <app-radio value="enterprise" label="Enterprise Plan"></app-radio>
</app-radio-group>
```

---

## 🔄 Select Component

### Component TypeScript (`select.component.ts`)

```typescript
import { Component, Input, Output, EventEmitter, HostListener, ElementRef, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption {
  value: any;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-select',
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SelectComponent),
    multi: true
  }]
})
export class SelectComponent implements ControlValueAccessor {
  @Input() options: SelectOption[] = [];
  @Input() placeholder: string = 'Select...';
  @Input() disabled: boolean = false;
  @Input() id: string = `select-${Math.random().toString(36).substr(2, 9)}`;

  @Output() selectionChange = new EventEmitter<any>();

  isOpen: boolean = false;
  selectedValue: any = null;

  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private elementRef: ElementRef) {}

  get selectedLabel(): string {
    const selected = this.options.find(opt => opt.value === this.selectedValue);
    return selected ? selected.label : this.placeholder;
  }

  writeValue(value: any): void {
    this.selectedValue = value;
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggle(): void {
    if (!this.disabled) {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        this.onTouched();
      }
    }
  }

  selectOption(option: SelectOption): void {
    if (!option.disabled) {
      this.selectedValue = option.value;
      this.onChange(option.value);
      this.selectionChange.emit(option.value);
      this.isOpen = false;
    }
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }

  @HostListener('keydown.escape')
  onEscape(): void {
    this.isOpen = false;
  }

  @HostListener('keydown.arrowdown', ['$event'])
  onArrowDown(event: Event): void {
    event.preventDefault();
    if (!this.isOpen) {
      this.isOpen = true;
    }
  }

  @HostListener('keydown.arrowup', ['$event'])
  onArrowUp(event: Event): void {
    event.preventDefault();
    if (!this.isOpen) {
      this.isOpen = true;
    }
  }
}
```

### Component Template (`select.component.html`)

```html
<div class="select-wrapper">
  <button
    type="button"
    [id]="id"
    [disabled]="disabled"
    (click)="toggle()"
    class="select-trigger"
    [class.select-trigger--open]="isOpen"
    [class.select-trigger--placeholder]="!selectedValue">
    <span class="select-value">{{ selectedLabel }}</span>
    <svg 
      class="select-icon"
      [class.select-icon--open]="isOpen"
      width="16" 
      height="16" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      stroke-width="2">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  </button>

  <div 
    *ngIf="isOpen" 
    class="select-dropdown"
    [@slideDown]>
    <div class="select-options">
      <button
        *ngFor="let option of options"
        type="button"
        [disabled]="option.disabled"
        (click)="selectOption(option)"
        class="select-option"
        [class.select-option--selected]="option.value === selectedValue"
        [class.select-option--disabled]="option.disabled">
        {{ option.label }}
      </button>
    </div>
  </div>
</div>
```

### Component Styles (`select.component.scss`)

```scss
@import 'src/styles/variables';

.select-wrapper {
  position: relative;
  width: 100%;
}

.select-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 40px;
  padding: $spacing-2 $spacing-3;
  border: 1px solid $color-input-border;
  border-radius: $radius-md;
  background-color: $color-background;
  font-size: $text-body-large;
  line-height: $line-height-body-large;
  color: $color-foreground;
  cursor: pointer;
  transition: border-color $transition-fast $ease-out,
              box-shadow $transition-fast $ease-out;

  &:hover:not(:disabled) {
    border-color: $slate-400;
  }

  &:focus-visible {
    outline: none;
    border-color: $color-primary;
    box-shadow: 0 0 0 2px rgba($color-primary, 0.1);
  }

  &:disabled {
    background-color: $slate-50;
    opacity: 0.6;
    cursor: not-allowed;
  }

  &--open {
    border-color: $color-primary;
    box-shadow: 0 0 0 2px rgba($color-primary, 0.1);
  }

  &--placeholder {
    color: $slate-400;
  }
}

.select-value {
  flex: 1;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.select-icon {
  flex-shrink: 0;
  color: $slate-500;
  transition: transform $transition-fast $ease-out;

  &--open {
    transform: rotate(180deg);
  }
}

.select-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 50;
  background-color: $color-background;
  border: 1px solid $color-border;
  border-radius: $radius-lg;
  box-shadow: $shadow-lg;
  padding: $spacing-1;
  max-height: 300px;
  overflow-y: auto;
}

.select-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.select-option {
  display: flex;
  align-items: center;
  width: 100%;
  padding: $spacing-2 $spacing-3;
  border: none;
  border-radius: $radius-sm;
  background: transparent;
  font-size: $text-body-small;
  line-height: $line-height-body-small;
  color: $color-foreground;
  text-align: left;
  cursor: pointer;
  transition: background-color $transition-fast $ease-out;

  &:hover:not(:disabled) {
    background-color: $slate-50;
  }

  &--selected {
    background-color: $color-primary;
    color: $color-primary-foreground;

    &:hover {
      background-color: $slate-800;
    }
  }

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
```

### Usage Example

```typescript
@Component({
  template: `
    <app-select
      [options]="countryOptions"
      placeholder="Select a country"
      formControlName="country">
    </app-select>
  `
})
export class ExampleComponent {
  countryOptions: SelectOption[] = [
    { value: 'us', label: 'United States' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
    { value: 'au', label: 'Australia', disabled: true }
  ];
}
```

---

## 🗂️ Tabs Component

### Component TypeScript (`tabs.component.ts`)

```typescript
import { Component, Input, Output, EventEmitter, ContentChildren, QueryList, AfterContentInit } from '@angular/core';

@Component({
  selector: 'app-tab',
  template: `
    <div *ngIf="active" class="tab-content" [@fadeIn]>
      <ng-content></ng-content>
    </div>
  `,
  styleUrls: ['./tabs.component.scss']
})
export class TabComponent {
  @Input() label: string = '';
  @Input() value: string = '';
  @Input() disabled: boolean = false;
  active: boolean = false;
}

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrls: ['./tabs.component.scss']
})
export class TabsComponent implements AfterContentInit {
  @Input() value: string = '';
  @Output() valueChange = new EventEmitter<string>();
  
  @ContentChildren(TabComponent) tabs!: QueryList<TabComponent>;

  ngAfterContentInit() {
    if (this.tabs.length > 0 && !this.value) {
      this.selectTab(this.tabs.first.value);
    } else if (this.value) {
      this.selectTab(this.value);
    }
  }

  selectTab(value: string): void {
    this.tabs.forEach(tab => {
      tab.active = tab.value === value;
    });
    this.value = value;
    this.valueChange.emit(value);
  }
}
```

### Component Template (`tabs.component.html`)

```html
<div class="tabs-container">
  <div class="tabs-list" role="tablist">
    <button
      *ngFor="let tab of tabs"
      type="button"
      role="tab"
      [disabled]="tab.disabled"
      [class.tab-trigger--active]="tab.active"
      [class.tab-trigger--disabled]="tab.disabled"
      [attr.aria-selected]="tab.active"
      (click)="selectTab(tab.value)"
      class="tab-trigger">
      {{ tab.label }}
    </button>
  </div>
  
  <div class="tabs-content">
    <ng-content></ng-content>
  </div>
</div>
```

### Component Styles (`tabs.component.scss`)

```scss
@import 'src/styles/variables';

.tabs-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.tabs-list {
  display: flex;
  align-items: center;
  gap: $spacing-1;
  border-bottom: 1px solid $color-border;
}

.tab-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-2 $spacing-3;
  border: none;
  background: transparent;
  font-size: $text-body-medium;
  font-weight: $font-weight-medium;
  color: $color-muted-foreground;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: color $transition-normal $ease-out,
              border-color $transition-normal $ease-out;
  position: relative;
  bottom: -1px;

  &:hover:not(:disabled) {
    color: $color-foreground;
  }

  &:focus-visible {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
    border-radius: $radius-sm;
  }

  &--active {
    color: $color-foreground;
    border-bottom-color: $color-primary;
  }

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.tabs-content {
  padding-top: $spacing-4;
}

.tab-content {
  animation: fadeIn 200ms ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### Usage Example

```html
<app-tabs [(value)]="activeTab">
  <app-tab label="Account" value="account">
    <h3>Account Settings</h3>
    <p>Manage your account settings here.</p>
  </app-tab>
  
  <app-tab label="Password" value="password">
    <h3>Password Settings</h3>
    <p>Change your password here.</p>
  </app-tab>
  
  <app-tab label="Notifications" value="notifications" [disabled]="true">
    <h3>Notification Settings</h3>
    <p>Configure notifications.</p>
  </app-tab>
</app-tabs>
```

---

## 🎛️ Switch Component

### Component TypeScript (`switch.component.ts`)

```typescript
import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-switch',
  templateUrl: './switch.component.html',
  styleUrls: ['./switch.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => SwitchComponent),
    multi: true
  }]
})
export class SwitchComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() disabled: boolean = false;
  @Input() id: string = `switch-${Math.random().toString(36).substr(2, 9)}`;

  checked: boolean = false;

  private onChange: (value: boolean) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: boolean): void {
    this.checked = value || false;
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggle(): void {
    if (!this.disabled) {
      this.checked = !this.checked;
      this.onChange(this.checked);
      this.onTouched();
    }
  }
}
```

### Component Template (`switch.component.html`)

```html
<div class="switch-wrapper">
  <button
    type="button"
    role="switch"
    [id]="id"
    [disabled]="disabled"
    [attr.aria-checked]="checked"
    [attr.aria-label]="label || 'Toggle switch'"
    (click)="toggle()"
    class="switch-button"
    [class.switch-button--checked]="checked">
    <span class="switch-thumb"></span>
  </button>
  <label *ngIf="label" [for]="id" class="switch-label">
    {{ label }}
  </label>
</div>
```

### Component Styles (`switch.component.scss`)

```scss
@import 'src/styles/variables';

.switch-wrapper {
  display: inline-flex;
  align-items: center;
  gap: $spacing-2;
}

.switch-button {
  position: relative;
  width: 44px;
  height: 24px;
  border: none;
  border-radius: $radius-full;
  background-color: $color-input-border;
  cursor: pointer;
  transition: background-color $transition-normal $ease-out;
  padding: 0;

  &:hover:not(:disabled) {
    background-color: $slate-400;
  }

  &:focus-visible {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &--checked {
    background-color: $color-primary;

    &:hover:not(:disabled) {
      background-color: $slate-800;
    }

    .switch-thumb {
      transform: translateX(20px);
    }
  }
}

.switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: $radius-full;
  background-color: $color-background;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: transform $transition-normal $ease-out;
}

.switch-label {
  font-size: $text-body-small;
  line-height: $line-height-body-small;
  color: $color-foreground;
  cursor: pointer;

  &:has(+ .switch-button:disabled) {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
```

---

## 📊 Progress Bar Component

### Component TypeScript (`progress.component.ts`)

```typescript
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-progress',
  templateUrl: './progress.component.html',
  styleUrls: ['./progress.component.scss']
})
export class ProgressComponent {
  @Input() value: number = 0;
  @Input() max: number = 100;
  @Input() showLabel: boolean = false;

  get percentage(): number {
    return Math.min(Math.max((this.value / this.max) * 100, 0), 100);
  }

  get label(): string {
    return `${Math.round(this.percentage)}%`;
  }
}
```

### Component Template (`progress.component.html`)

```html
<div class="progress-wrapper">
  <div 
    class="progress-bar"
    role="progressbar"
    [attr.aria-valuenow]="value"
    [attr.aria-valuemin]="0"
    [attr.aria-valuemax]="max">
    <div 
      class="progress-indicator"
      [style.width.%]="percentage">
    </div>
  </div>
  <span *ngIf="showLabel" class="progress-label">{{ label }}</span>
</div>
```

### Component Styles (`progress.component.scss`)

```scss
@import 'src/styles/variables';

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  width: 100%;
}

.progress-bar {
  position: relative;
  width: 100%;
  height: 8px;
  overflow: hidden;
  border-radius: $radius-full;
  background-color: $slate-200;
}

.progress-indicator {
  height: 100%;
  background-color: $color-primary;
  border-radius: $radius-full;
  transition: width 300ms $ease-out;
}

.progress-label {
  flex-shrink: 0;
  font-size: $text-body-small;
  font-weight: $font-weight-medium;
  color: $color-foreground;
}
```

---

## 🏷️ Badge Component

### Component TypeScript (`badge.component.ts`)

```typescript
import { Component, Input } from '@angular/core';

export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive';

@Component({
  selector: 'app-badge',
  template: '<ng-content></ng-content>',
  styleUrls: ['./badge.component.scss']
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'default';

  get hostClasses(): string {
    return `badge badge--${this.variant}`;
  }
}
```

### Component Styles (`badge.component.scss`)

```scss
@import 'src/styles/variables';

app-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px $spacing-2;
  border-radius: $radius-full;
  font-size: 12px;
  font-weight: $font-weight-medium;
  line-height: 16px;
  white-space: nowrap;

  &.badge--default {
    background-color: $color-primary;
    color: $color-primary-foreground;
  }

  &.badge--secondary {
    background-color: $color-secondary;
    color: $color-secondary-foreground;
  }

  &.badge--outline {
    background-color: transparent;
    border: 1px solid $color-border;
    color: $color-foreground;
  }

  &.badge--destructive {
    background-color: $color-destructive;
    color: $color-destructive-foreground;
  }
}
```

---

## 🔔 Toast / Alert Service

### Toast Service (`toast.service.ts`)

```typescript
import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface Toast {
  id: string;
  message: string;
  title?: string;
  variant?: 'default' | 'destructive' | 'success';
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastSubject = new Subject<Toast>();
  public toasts$: Observable<Toast> = this.toastSubject.asObservable();

  show(toast: Omit<Toast, 'id'>): void {
    const id = Math.random().toString(36).substr(2, 9);
    const duration = toast.duration || 5000;
    
    this.toastSubject.next({ ...toast, id });

    if (duration > 0) {
      setTimeout(() => this.dismiss(id), duration);
    }
  }

  success(message: string, title?: string): void {
    this.show({ message, title, variant: 'success' });
  }

  error(message: string, title?: string): void {
    this.show({ message, title, variant: 'destructive' });
  }

  dismiss(id: string): void {
    // Implementation for dismissing toast
  }
}
```

### Toast Container Component (`toast-container.component.ts`)

```typescript
import { Component, OnInit } from '@angular/core';
import { ToastService, Toast } from './toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toast-container">
      <app-toast
        *ngFor="let toast of toasts"
        [toast]="toast"
        (dismissed)="onDismiss($event)">
      </app-toast>
    </div>
  `,
  styleUrls: ['./toast.component.scss']
})
export class ToastContainerComponent implements OnInit {
  toasts: Toast[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.toastService.toasts$.subscribe(toast => {
      this.toasts.push(toast);
    });
  }

  onDismiss(id: string) {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }
}
```

---

## 📦 Complete UI Module

### ui.module.ts (Updated)

```typescript
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

// Components
import { ButtonComponent } from './components/button/button.component';
import { InputComponent } from './components/input/input.component';
import { CheckboxComponent } from './components/checkbox/checkbox.component';
import { RadioComponent, RadioGroupComponent } from './components/radio/radio.component';
import { SelectComponent } from './components/select/select.component';
import { TabsComponent, TabComponent } from './components/tabs/tabs.component';
import { SwitchComponent } from './components/switch/switch.component';
import { ProgressComponent } from './components/progress/progress.component';
import { BadgeComponent } from './components/badge/badge.component';
import { 
  CardComponent,
  CardHeaderComponent,
  CardTitleComponent,
  CardDescriptionComponent,
  CardContentComponent,
  CardFooterComponent
} from './components/card/card.component';
import { DialogComponent } from './components/dialog/dialog.component';
import { ToastContainerComponent } from './components/toast/toast-container.component';

// Directives
import { FocusVisibleDirective } from './directives/focus-visible.directive';

const COMPONENTS = [
  ButtonComponent,
  InputComponent,
  CheckboxComponent,
  RadioComponent,
  RadioGroupComponent,
  SelectComponent,
  TabsComponent,
  TabComponent,
  SwitchComponent,
  ProgressComponent,
  BadgeComponent,
  CardComponent,
  CardHeaderComponent,
  CardTitleComponent,
  CardDescriptionComponent,
  CardContentComponent,
  CardFooterComponent,
  DialogComponent,
  ToastContainerComponent
];

const DIRECTIVES = [
  FocusVisibleDirective
];

@NgModule({
  declarations: [
    ...COMPONENTS,
    ...DIRECTIVES
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    BrowserAnimationsModule
  ],
  exports: [
    ...COMPONENTS,
    ...DIRECTIVES
  ]
})
export class UiModule { }
```

---

## 🎯 Angular Patterns & Best Practices

### 1. Standalone Components (Angular 14+)

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
  // Component logic
}
```

### 2. Signals (Angular 16+)

```typescript
import { Component, signal, computed } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: `
    <div>
      <p>Count: {{ count() }}</p>
      <p>Double: {{ doubleCount() }}</p>
      <button (click)="increment()">Increment</button>
    </div>
  `
})
export class CounterComponent {
  count = signal(0);
  doubleCount = computed(() => this.count() * 2);

  increment() {
    this.count.update(value => value + 1);
  }
}
```

### 3. Custom Form Control

```typescript
import { Component, forwardRef } from '@angular/core';
import { 
  ControlValueAccessor, 
  NG_VALUE_ACCESSOR,
  NG_VALIDATORS,
  Validator,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

@Component({
  selector: 'app-custom-input',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomInputComponent),
      multi: true
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => CustomInputComponent),
      multi: true
    }
  ]
})
export class CustomInputComponent implements ControlValueAccessor, Validator {
  // CVA implementation
  writeValue(value: any): void {}
  registerOnChange(fn: any): void {}
  registerOnTouched(fn: any): void {}
  setDisabledState(isDisabled: boolean): void {}

  // Validator implementation
  validate(control: AbstractControl): ValidationErrors | null {
    return null;
  }
}
```

### 4. Directive for Accessibility

```typescript
import { Directive, HostBinding, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appKeyboardNavigable]'
})
export class KeyboardNavigableDirective {
  @Input() tabindex: number = 0;
  
  @HostBinding('attr.tabindex') get tabIndex() {
    return this.tabindex;
  }

  @HostListener('keydown.enter', ['$event'])
  @HostListener('keydown.space', ['$event'])
  onActivate(event: KeyboardEvent): void {
    event.preventDefault();
    (event.target as HTMLElement).click();
  }
}
```

### 5. Service for Theme Management

```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeSubject = new BehaviorSubject<Theme>('light');
  public theme$: Observable<Theme> = this.themeSubject.asObservable();

  constructor() {
    this.loadTheme();
  }

  private loadTheme(): void {
    const saved = localStorage.getItem('theme') as Theme;
    if (saved) {
      this.setTheme(saved);
    }
  }

  setTheme(theme: Theme): void {
    this.themeSubject.next(theme);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }

  toggleTheme(): void {
    const current = this.themeSubject.value;
    this.setTheme(current === 'light' ? 'dark' : 'light');
  }
}
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install @angular/core @angular/common @angular/forms @angular/animations
```

### 2. Setup Styles

```scss
// src/styles.scss
@import 'styles/variables';

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: $font-family-sans;
  color: $color-foreground;
  background-color: $color-background;
}
```

### 3. Import UI Module

```typescript
// app.module.ts
import { UiModule } from './shared/ui.module';

@NgModule({
  imports: [
    // ... other modules
    UiModule
  ]
})
export class AppModule { }
```

### 4. Use Components

```html
<!-- app.component.html -->
<div class="container">
  <app-card>
    <app-card-header>
      <app-card-title>Welcome</app-card-title>
      <app-card-description>Get started with our UI components</app-card-description>
    </app-card-header>
    
    <app-card-content>
      <app-input label="Email" placeholder="Enter your email"></app-input>
      <app-button (clicked)="submit()">Submit</app-button>
    </app-card-content>
  </app-card>
</div>
```

---

## 📚 Additional Resources

- [Angular Documentation](https://angular.io/docs)
- [Angular Material](https://material.angular.io/)
- [RxJS](https://rxjs.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Готово!** Полная Angular имплементация shadcn/ui дизайн-системы с best practices и готовыми к использованию компонентами. 🎉
