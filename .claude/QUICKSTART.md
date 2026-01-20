# 🚀 Quick Start Guide - Claude Code Skills

Быстрая справка по использованию skills для mindIxDb-ui проекта.

## 📋 Доступные команды

```bash
/api-service-gen <domain>              # Генерация API сервиса
/component-gen <name> --type=<type>    # Генерация компонента
/feature-gen <name> --pages=<pages>    # Генерация feature модуля
/arch-validate [--scope] [--fix]       # Валидация архитектуры
```

## 🎯 Типичные сценарии

### Сценарий 1: Новый раздел приложения

Создаём новый раздел "Аналитика" с несколькими страницами:

```bash
# 1. Генерируем feature со всей инфраструктурой
/feature-gen analytics --api-domain=analytics --pages=dashboard,reports,settings

# 2. Добавляем дополнительные компоненты
/component-gen analytics-chart --type=card --feature=analytics
/component-gen export-dialog --type=dialog --feature=analytics

# 3. Проверяем код
/arch-validate
```

**Что получим:**
- ✅ API сервис в `src/api/analytics/`
- ✅ Роуты в `src/app/features/analytics/analytics.routes.ts`
- ✅ Компоненты страниц: dashboard, reports, settings
- ✅ DTO модели для API
- ✅ Готовая структура для интеграции

---

### Сценарий 2: Добавление API endpoint

Нужно добавить новый API для работы с уведомлениями:

```bash
# 1. Генерируем API сервис
/api-service-gen notifications

# 2. Или с кастомными методами
/api-service-gen notifications --endpoints=markAsRead,markAllAsRead,getUnreadCount

# 3. Проверяем сгенерированный код
/arch-validate --scope=api
```

**Что получим:**
- ✅ `src/api/notifications/notifications.service.ts`
- ✅ Request DTO: `CreateNotificationReq`, etc.
- ✅ Response DTO: `NotificationRes`
- ✅ Типизированные методы с Observable

---

### Сценарий 3: Новый UI компонент

Создаём форму редактирования профиля:

```bash
# Генерируем form компонент
/component-gen profile-edit-form --type=form --feature=settings

# Или страницу
/component-gen profile-settings --type=page --feature=settings

# Проверяем стили
/arch-validate --scope=components
```

**Что получим:**
- ✅ Standalone компонент с OnPush
- ✅ PrimeNG компоненты и стили
- ✅ Reactive форма (для type=form)
- ✅ Правильные imports с path aliases

---

### Сценарий 4: Проверка качества кода

Регулярная проверка соответствия стандартам:

```bash
# Полная проверка проекта
/arch-validate

# Проверка только API
/arch-validate --scope=api

# Проверка компонентов с автоисправлением
/arch-validate --scope=components --fix
```

**Что проверяется:**
- ✅ Нет HTTP в компонентах
- ✅ Правильные path aliases
- ✅ OnPush change detection
- ✅ Инициализация DTO полей
- ✅ Async pipe для Observable
- ✅ Соответствие UI гайдлайнам

---

## 💡 Полезные комбинации

### Быстрый старт нового feature
```bash
/feature-gen <name> --api-domain=<name> --pages=list,detail,edit && /arch-validate
```

### API + Компонент
```bash
/api-service-gen users && /component-gen user-list --type=page --feature=users
```

### Проверка и исправление
```bash
/arch-validate --scope=all --fix
```

---

## 🎨 Шаблоны компонентов

### Page (страница)
```bash
/component-gen dashboard --type=page --feature=analytics
```
→ Полноэкранная страница с заголовком, контентом, навигацией

### Dialog (диалог)
```bash
/component-gen confirm-delete --type=dialog
```
→ Модальное окно с PrimeNG Dialog

### Card (карточка)
```bash
/component-gen stats-card --type=card --feature=dashboard
```
→ Переиспользуемая карточка с минималистичным дизайном

### Form (форма)
```bash
/component-gen user-form --type=form --feature=users
```
→ Reactive форма с валидацией и PrimeNG inputs

---

## 📦 Структура после генерации

### Feature модуль
```
src/app/features/analytics/
├── analytics.routes.ts          # Lazy routes
├── components/
│   ├── dashboard/               # Page component
│   ├── reports/                 # Page component
│   └── settings/                # Page component
└── services/                    # Optional

src/api/analytics/
├── analytics.service.ts         # API service
└── models/
    ├── analytics.res.ts
    └── create-analytics.req.ts
```

### Standalone компонент
```
src/app/features/settings/components/profile-edit-form/
├── profile-edit-form.component.ts
├── profile-edit-form.component.html
└── profile-edit-form.component.scss (optional)
```

### API сервис
```
src/api/notifications/
├── notifications.service.ts
└── models/
    ├── notification.res.ts
    ├── create-notification.req.ts
    └── mark-as-read.req.ts
```

---

## ⚠️ Важные правила

1. **Всегда проверяйте код после генерации:**
   ```bash
   /arch-validate
   ```

2. **Используйте path aliases:**
   ```typescript
   // ✅ Правильно
   import { UserService } from '@api/user/user.service';

   // ❌ Неправильно
   import { UserService } from '../../../api/user/user.service';
   ```

3. **Не делайте HTTP вызовы в компонентах:**
   ```typescript
   // ✅ Правильно
   constructor(private userService: UserService) {}

   // ❌ Неправильно
   constructor(private http: HttpClient) {}
   ```

4. **Используйте async pipe:**
   ```html
   <!-- ✅ Правильно -->
   <div *ngIf="data$ | async as data">{{ data.name }}</div>

   <!-- ❌ Неправильно -->
   <div>{{ data.name }}</div> <!-- с subscribe в компоненте -->
   ```

---

## 🔧 Troubleshooting

### "Skill not found"
- Убедитесь что файл `.claude/skills.json` существует
- Проверьте что skill включён (`enabled: true`)

### "Import errors"
- Запустите `/arch-validate --fix`
- Проверьте `tsconfig.json` path aliases

### "Validation errors"
- Прочитайте отчёт `/arch-validate`
- Используйте `--fix` для автоисправления простых ошибок
- Сложные ошибки исправляйте вручную

---

**Для подробной документации см. `.claude/README.md`**
