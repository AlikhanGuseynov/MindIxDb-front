# Angular shadcn/ui Quick Reference

## 🎯 Быстрая настройка

### 1. Создание SCSS variables

```scss
// src/styles/_variables.scss
$color-primary: #0f172a;
$color-secondary: #f1f5f9;
$color-border: #cbd5e1;
$spacing-4: 16px;
$spacing-6: 24px;
$radius-md: 6px;
$transition-fast: 150ms;
```

### 2. Импорт в главный файл

```scss
// src/styles.scss
@import 'styles/variables';

body {
  font-family: 'Inter', sans-serif;
  color: $color-primary;
}
```

---

## 🔘 Button - Быстрые примеры

### TypeScript
```typescript
@Component({
  selector: 'app-button',
  template: '<button [type]="type"><ng-content></ng-content></button>',
  styleUrls: ['./button.component.scss']
})
export class ButtonComponent {
  @Input() variant: 'default' | 'outline' | 'destructive' = 'default';
  @Input() type: 'button' | 'submit' = 'button';
  @Output() clicked = new EventEmitter<MouseEvent>();
}
```

### SCSS
```scss
.btn {
  height: 40px;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  font-size: 14px;
  
  &--default {
    background: #0f172a;
    color: #ffffff;
  }
  
  &--outline {
    border: 1px solid #cbd5e1;
    background: transparent;
  }
}
```

### HTML Usage
```html
<app-button variant="default" (clicked)="submit()">
  Submit
</app-button>

<app-button variant="outline" type="button">
  Cancel
</app-button>
```

---

## 📝 Input с FormControl

### TypeScript
```typescript
@Component({
  selector: 'app-input',
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => InputComponent),
    multi: true
  }]
})
export class InputComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() error: string = '';
  value: string = '';
  
  onChange = (value: string) => {};
  onTouched = () => {};
  
  writeValue(value: string): void {
    this.value = value;
  }
  
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
}
```

### Template
```html
<div class="input-wrapper">
  <label *ngIf="label">{{ label }}</label>
  <input 
    [value]="value"
    (input)="onChange($any($event.target).value)"
    (blur)="onTouched()"
  />
  <span *ngIf="error" class="error">{{ error }}</span>
</div>
```

### Reactive Forms Usage
```typescript
form = this.fb.group({
  email: ['', [Validators.required, Validators.email]]
});
```

```html
<form [formGroup]="form">
  <app-input 
    formControlName="email"
    label="Email"
    [error]="getError('email')">
  </app-input>
</form>
```

---

## 🃏 Card Structure

### HTML
```html
<app-card>
  <app-card-header>
    <app-card-title>Title</app-card-title>
    <app-card-description>Description</app-card-description>
  </app-card-header>
  
  <app-card-content>
    Content here
  </app-card-content>
  
  <app-card-footer>
    <app-button>Action</app-button>
  </app-card-footer>
</app-card>
```

### SCSS
```scss
app-card {
  display: block;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 24px;
}

app-card-header {
  margin-bottom: 16px;
}
```

---

## 🗨️ Dialog с Service

### Service
```typescript
@Injectable({ providedIn: 'root' })
export class DialogService {
  private dialogSubject = new Subject<boolean>();
  
  open(): void {
    this.dialogSubject.next(true);
  }
  
  close(): void {
    this.dialogSubject.next(false);
  }
}
```

### Component
```typescript
@Component({
  selector: 'app-dialog',
  template: `
    <div *ngIf="open" class="dialog-overlay" (click)="close()">
      <div class="dialog-content" (click)="$event.stopPropagation()">
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class DialogComponent {
  @Input() open: boolean = false;
  @Output() closed = new EventEmitter();
}
```

---

## ☑️ Checkbox

### Template
```html
<div class="checkbox">
  <input 
    type="checkbox" 
    [id]="id"
    [checked]="checked"
    (change)="toggle()"
  />
  <label [for]="id">
    <span class="checkbox-box">
      <svg *ngIf="checked"><!-- checkmark --></svg>
    </span>
    {{ label }}
  </label>
</div>
```

### SCSS
```scss
.checkbox-box {
  width: 16px;
  height: 16px;
  border: 2px solid #cbd5e1;
  border-radius: 4px;
  
  input:checked + label & {
    background: #0f172a;
    border-color: #0f172a;
  }
}
```

---

## 🔄 Select Dropdown

### Template
```html
<button (click)="toggle()" class="select-trigger">
  {{ selectedLabel }}
  <svg class="chevron"></svg>
</button>

<div *ngIf="isOpen" class="select-dropdown">
  <button 
    *ngFor="let option of options"
    (click)="selectOption(option)"
    class="select-option">
    {{ option.label }}
  </button>
</div>
```

### TypeScript
```typescript
export interface SelectOption {
  value: any;
  label: string;
}

export class SelectComponent {
  @Input() options: SelectOption[] = [];
  isOpen = false;
  selectedValue: any;
  
  selectOption(option: SelectOption) {
    this.selectedValue = option.value;
    this.isOpen = false;
  }
}
```

---

## 🗂️ Tabs

### HTML Usage
```html
<app-tabs [(value)]="activeTab">
  <app-tab label="Account" value="account">
    Account content
  </app-tab>
  <app-tab label="Settings" value="settings">
    Settings content
  </app-tab>
</app-tabs>
```

### TypeScript
```typescript
@Component({ /* ... */ })
export class TabsComponent {
  @Input() value: string = '';
  @ContentChildren(TabComponent) tabs!: QueryList<TabComponent>;
  
  selectTab(value: string) {
    this.tabs.forEach(tab => {
      tab.active = tab.value === value;
    });
  }
}
```

---

## 🎛️ Switch Toggle

### Template
```html
<button 
  class="switch"
  [class.switch--on]="checked"
  (click)="toggle()">
  <span class="switch-thumb"></span>
</button>
```

### SCSS
```scss
.switch {
  width: 44px;
  height: 24px;
  border-radius: 9999px;
  background: #cbd5e1;
  
  &--on {
    background: #0f172a;
    
    .switch-thumb {
      transform: translateX(20px);
    }
  }
}

.switch-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: white;
  transition: transform 200ms;
}
```

---

## 🏷️ Badge

### Usage
```html
<app-badge variant="default">New</app-badge>
<app-badge variant="destructive">Error</app-badge>
<app-badge variant="outline">Draft</app-badge>
```

### SCSS
```scss
app-badge {
  display: inline-flex;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  
  &.badge--default {
    background: #0f172a;
    color: white;
  }
  
  &.badge--outline {
    border: 1px solid #cbd5e1;
  }
}
```

---

## 📊 Progress Bar

### Template
```html
<div class="progress-bar">
  <div 
    class="progress-indicator"
    [style.width.%]="percentage">
  </div>
</div>
```

### TypeScript
```typescript
@Input() value: number = 0;
@Input() max: number = 100;

get percentage(): number {
  return (this.value / this.max) * 100;
}
```

### SCSS
```scss
.progress-bar {
  height: 8px;
  border-radius: 9999px;
  background: #e2e8f0;
}

.progress-indicator {
  height: 100%;
  background: #0f172a;
  border-radius: 9999px;
  transition: width 300ms;
}
```

---

## 🔔 Toast Notifications

### Service
```typescript
@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastSubject = new Subject<Toast>();
  toasts$ = this.toastSubject.asObservable();
  
  show(message: string, variant?: string) {
    this.toastSubject.next({ 
      id: Math.random().toString(),
      message,
      variant 
    });
  }
  
  success(message: string) {
    this.show(message, 'success');
  }
  
  error(message: string) {
    this.show(message, 'destructive');
  }
}
```

### Usage
```typescript
constructor(private toast: ToastService) {}

submit() {
  this.api.save().subscribe({
    next: () => this.toast.success('Saved!'),
    error: () => this.toast.error('Failed')
  });
}
```

---

## 🎨 Tailwind-подобные утилиты в SCSS

### Создание миксинов
```scss
// _mixins.scss
@mixin flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

@mixin focus-ring {
  &:focus-visible {
    outline: 2px solid $color-primary;
    outline-offset: 2px;
  }
}

@mixin truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

### Использование
```scss
.button {
  @include flex-center;
  @include focus-ring;
  height: 40px;
  padding: $spacing-2 $spacing-4;
}
```

---

## 📱 Responsive Service

### TypeScript
```typescript
@Injectable({ providedIn: 'root' })
export class ResponsiveService {
  breakpoint$ = fromEvent(window, 'resize').pipe(
    startWith(null),
    map(() => this.getBreakpoint())
  );
  
  getBreakpoint(): 'xs' | 'sm' | 'md' | 'lg' {
    const width = window.innerWidth;
    if (width >= 1024) return 'lg';
    if (width >= 768) return 'md';
    if (width >= 640) return 'sm';
    return 'xs';
  }
}
```

### Usage
```typescript
constructor(private responsive: ResponsiveService) {}

ngOnInit() {
  this.responsive.breakpoint$.subscribe(bp => {
    console.log('Breakpoint:', bp);
  });
}
```

```html
<div *ngIf="(responsive.breakpoint$ | async) === 'lg'">
  Desktop view
</div>
```

---

## ✅ Validation Messages

### Helper Function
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

### Usage
```html
<app-input
  formControlName="email"
  [error]="getErrorMessage('email')">
</app-input>
```

---

## 🎯 Common Patterns

### Loading State
```typescript
isLoading = signal(false);

async submit() {
  this.isLoading.set(true);
  try {
    await this.api.save();
  } finally {
    this.isLoading.set(false);
  }
}
```

```html
<app-button [loading]="isLoading()">
  Submit
</app-button>
```

### Conditional Classes
```typescript
get buttonClasses(): string {
  return [
    'btn',
    `btn--${this.variant}`,
    `btn--${this.size}`,
    this.disabled ? 'btn--disabled' : ''
  ].filter(Boolean).join(' ');
}
```

### Debounced Input
```typescript
searchControl = new FormControl('');

ngOnInit() {
  this.searchControl.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged()
  ).subscribe(value => {
    this.search(value);
  });
}
```

---

## 🚀 Quick Setup Commands

```bash
# Создать компонент
ng generate component shared/components/button

# Создать сервис
ng generate service core/services/design-tokens

# Создать директиву
ng generate directive shared/directives/focus-visible

# Создать модуль
ng generate module shared/ui --flat
```

---

## 📦 Module Template

```typescript
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { ButtonComponent } from './components/button/button.component';
// ... import other components

@NgModule({
  declarations: [
    ButtonComponent,
    // ... other components
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  exports: [
    ButtonComponent,
    // ... other components
  ]
})
export class UiModule { }
```

---

## 🎨 Design Token Constants

```typescript
// constants/design-tokens.ts
export const COLORS = {
  primary: '#0f172a',
  secondary: '#f1f5f9',
  border: '#cbd5e1',
  destructive: '#ef4444'
} as const;

export const SPACING = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px'
} as const;

export const RADIUS = {
  sm: '4px',
  md: '6px',
  lg: '8px',
  full: '9999px'
} as const;
```

---

## 💡 Pro Tips

1. **Используйте OnPush Change Detection** для лучшей производительности
2. **Создавайте директивы** для переиспользуемой логики
3. **Используйте RxJS операторы** для асинхронных операций
4. **Signals (Angular 16+)** для реактивного состояния
5. **Standalone Components** для модульности

---

**Быстрый старт готов! 🚀**

Для полной документации см. `ANGULAR_DESIGN_SYSTEM_RULES.md`
