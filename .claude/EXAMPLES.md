# 📚 Примеры использования Skills

Реальные примеры генерации кода для mindIxDb-ui проекта.

## Пример 1: Добавление раздела "Настройки"

Создадим полноценный раздел настроек с несколькими страницами.

### Шаг 1: Генерация feature модуля

```bash
/feature-gen settings --pages=general,security,notifications,appearance
```

**Результат:**
```
src/app/features/settings/
├── settings.routes.ts
└── components/
    ├── general/
    │   ├── general.component.ts
    │   └── general.component.html
    ├── security/
    │   ├── security.component.ts
    │   └── security.component.html
    ├── notifications/
    │   ├── notifications.component.ts
    │   └── notifications.component.html
    └── appearance/
        ├── appearance.component.ts
        └── appearance.component.html
```

### Шаг 2: Добавление формы смены пароля

```bash
/component-gen change-password-form --type=form --feature=settings
```

### Шаг 3: Интеграция в app.routes.ts

Добавьте вручную в `src/app/app.routes.ts`:

```typescript
{
  path: 'settings',
  loadChildren: () => import('./features/settings/settings.routes')
    .then(m => m.SETTINGS_ROUTES),
  canActivate: [authGuard]
}
```

### Шаг 4: Проверка

```bash
/arch-validate
```

---

## Пример 2: API для работы с командами

Создадим API сервис для управления командами в организации.

### Шаг 1: Генерация API сервиса

```bash
/api-service-gen team --endpoints=addMember,removeMember,updateRole,getMembers
```

**Результат:**
```
src/api/team/
├── team.service.ts
└── models/
    ├── team.res.ts
    ├── create-team.req.ts
    ├── add-member.req.ts
    ├── update-role.req.ts
    └── team-member.res.ts
```

### Шаг 2: Пример использования в компоненте

```typescript
// src/app/features/organization/components/team-management/team-management.component.ts

import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamService } from '@api/team/team.service';
import { NotificationService } from '@shared/service/notification.service';
import { Observable } from 'rxjs';
import { TeamRes } from '@api/team/models/team.res';

@Component({
  selector: 'app-team-management',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  template: `
    <div *ngIf="team$ | async as team">
      <h2>{{ team.name }}</h2>
      <!-- Список членов команды -->
    </div>
  `
})
export class TeamManagementComponent implements OnInit {
  team$!: Observable<TeamRes>;

  constructor(
    private teamService: TeamService,
    private notification: NotificationService
  ) {}

  ngOnInit() {
    this.loadTeam();
  }

  private loadTeam() {
    this.team$ = this.teamService.getById('team-id');
  }
}
```

---

## Пример 3: Дашборд с карточками метрик

Создадим дашборд с несколькими карточками статистики.

### Шаг 1: Генерация страницы дашборда

```bash
/component-gen metrics-dashboard --type=page --feature=dashboard
```

### Шаг 2: Генерация карточек

```bash
/component-gen metric-card --type=card --feature=dashboard
/component-gen chart-card --type=card --feature=dashboard
/component-gen activity-card --type=card --feature=dashboard
```

### Шаг 3: API для метрик

```bash
/api-service-gen metrics --endpoints=getDashboard,getChartData,getActivity
```

### Шаг 4: Пример структуры дашборда

```html
<!-- metrics-dashboard.component.html -->
<div class="container mx-auto p-6">
  <h1 class="text-3xl font-bold mb-6">Дашборд</h1>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
    <!-- Карточки метрик -->
    <app-metric-card
      *ngFor="let metric of metrics$ | async"
      [data]="metric">
    </app-metric-card>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Карточка с графиком -->
    <app-chart-card [chartData]="chartData$ | async"></app-chart-card>

    <!-- Карточка активности -->
    <app-activity-card [activities]="activities$ | async"></app-activity-card>
  </div>
</div>
```

---

## Пример 4: Диалог подтверждения удаления

### Шаг 1: Генерация диалога

```bash
/component-gen delete-confirmation --type=dialog
```

### Шаг 2: Пример использования

```typescript
// delete-confirmation.component.ts
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-delete-confirmation',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DialogModule, ButtonModule],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [dismissableMask]="true"
      header="Подтверждение удаления">

      <p class="mb-4">Вы уверены, что хотите удалить "{{ itemName }}"?</p>
      <p class="text-sm text-gray-600">Это действие нельзя отменить.</p>

      <ng-template pTemplate="footer">
        <button
          pButton
          label="Отмена"
          class="p-button-outlined p-button-secondary"
          (click)="onCancel()">
        </button>
        <button
          pButton
          label="Удалить"
          class="p-button-danger"
          (click)="onConfirm()">
        </button>
      </ng-template>
    </p-dialog>
  `
})
export class DeleteConfirmationComponent {
  @Input() visible = false;
  @Input() itemName = '';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm() {
    this.confirm.emit();
    this.visible = false;
  }

  onCancel() {
    this.cancel.emit();
    this.visible = false;
  }
}
```

### Использование в родительском компоненте:

```html
<app-delete-confirmation
  [(visible)]="showDeleteDialog"
  [itemName]="selectedItem?.name"
  (confirm)="handleDelete()"
  (cancel)="showDeleteDialog = false">
</app-delete-confirmation>

<button
  pButton
  label="Удалить"
  class="p-button-danger"
  (click)="showDeleteDialog = true">
</button>
```

---

## Пример 5: Форма создания проекта (на основе существующего API)

### Шаг 1: Генерация компонента формы

```bash
/component-gen project-create-form --type=form --feature=project
```

### Шаг 2: Реализация формы

```typescript
// project-create-form.component.ts
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProjectService } from '@api/project/project.service';
import { CreateProjectReq } from '@api/project/models/create-project.req';
import { NotificationService } from '@shared/service/notification.service';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { catchError, of } from 'rxjs';

@Component({
  selector: 'app-project-create-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    InputTextareaModule,
    ButtonModule
  ],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
      <div>
        <label for="name" class="block text-sm font-medium mb-2">Название</label>
        <input
          pInputText
          id="name"
          formControlName="name"
          class="w-full"
          placeholder="Введите название проекта" />
        <small class="text-red-500" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">
          Название обязательно
        </small>
      </div>

      <div>
        <label for="description" class="block text-sm font-medium mb-2">Описание</label>
        <textarea
          pInputTextarea
          id="description"
          formControlName="description"
          class="w-full"
          rows="4"
          placeholder="Опишите проект">
        </textarea>
      </div>

      <div class="flex gap-2 justify-end">
        <button
          pButton
          type="button"
          label="Отмена"
          class="p-button-outlined p-button-secondary"
          (click)="onCancel()">
        </button>
        <button
          pButton
          type="submit"
          label="Создать"
          [disabled]="form.invalid">
        </button>
      </div>
    </form>
  `
})
export class ProjectCreateFormComponent {
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private notification: NotificationService,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: ['']
    });
  }

  onSubmit() {
    if (this.form.invalid) return;

    const req: CreateProjectReq = {
      name: this.form.value.name,
      description: this.form.value.description
    };

    this.projectService.create(req).pipe(
      catchError(error => {
        this.notification.error('Ошибка при создании проекта');
        return of(null);
      })
    ).subscribe(project => {
      if (project) {
        this.notification.success('Проект создан успешно');
        this.router.navigate(['/projects', project.id]);
      }
    });
  }

  onCancel() {
    this.router.navigate(['/projects']);
  }
}
```

---

## Пример 6: Валидация существующего кода

### Проверка API слоя

```bash
/arch-validate --scope=api
```

**Возможные нарушения:**
```
=== API Layer Violations ===

❌ src/api/user/models/user.req.ts:5
   Uninitialized field 'email: string'
   → Should be: email = '';

❌ src/api/auth/auth.service.ts:15
   Missing return type Observable<LoginRes>

✅ Fix: /arch-validate --scope=api --fix
```

### Проверка компонентов

```bash
/arch-validate --scope=components
```

**Возможные нарушения:**
```
=== Component Violations ===

❌ src/app/features/dashboard/dashboard.component.ts:12
   Direct HttpClient injection
   → Use API service instead

❌ src/app/features/profile/profile.component.ts:8
   Missing OnPush change detection strategy

❌ src/app/features/users/user-list.component.ts:25
   Manual subscription - use async pipe

✅ Fix: /arch-validate --scope=components --fix
```

---

## Пример 7: Полный workflow - новый feature "Аналитика"

### 1. Планирование

Нужно создать:
- Дашборд с графиками
- Страница отчётов
- Экспорт данных
- API для получения данных

### 2. Генерация структуры

```bash
# Генерируем feature с API
/feature-gen analytics --api-domain=analytics --pages=dashboard,reports,export
```

### 3. Добавляем компоненты

```bash
# Карточки для метрик
/component-gen analytics-metric-card --type=card --feature=analytics

# Диалог экспорта
/component-gen export-data-dialog --type=dialog --feature=analytics

# График
/component-gen analytics-chart --type=card --feature=analytics
```

### 4. Расширяем API (если нужно)

Добавьте методы в `src/api/analytics/analytics.service.ts`:

```typescript
export class AnalyticsService {
  // ... generated methods ...

  exportToCSV(params: ExportReq): Observable<Blob> {
    return this._http.post(`${this.baseUrl}/export/csv`, params, {
      responseType: 'blob'
    });
  }

  getChartData(period: string): Observable<ChartDataRes> {
    return this._http.get<ChartDataRes>(`${this.baseUrl}/chart/${period}`);
  }
}
```

### 5. Интеграция в роутинг

В `src/app/app.routes.ts`:

```typescript
{
  path: 'analytics',
  loadChildren: () => import('./features/analytics/analytics.routes')
    .then(m => m.ANALYTICS_ROUTES),
  canActivate: [authGuard],
  data: { breadcrumb: 'Аналитика' }
}
```

### 6. Валидация

```bash
/arch-validate
```

### 7. Результат

Полноценный feature модуль:
- ✅ Lazy-loaded роуты
- ✅ API сервис с типизацией
- ✅ Компоненты страниц
- ✅ Переиспользуемые карточки
- ✅ Диалоги
- ✅ Соответствие стандартам проекта

---

## Советы по использованию

1. **Начинайте с feature-gen для больших модулей**
   - Создаёт всю необходимую инфраструктуру сразу

2. **Используйте component-gen для отдельных компонентов**
   - Идеально для расширения существующих features

3. **Регулярно запускайте arch-validate**
   - Поддерживает код в соответствии со стандартами

4. **Проверяйте swagger.json перед генерацией API**
   - Убедитесь что эндпоинты совпадают с backend

5. **Используйте --fix для быстрого исправления**
   - Экономит время на рутинных правках

---

**Больше информации в `.claude/README.md` и `.claude/QUICKSTART.md`**
