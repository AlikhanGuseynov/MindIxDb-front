# Claude Code Skills для mindIxDb-ui

Набор специализированных навыков (skills) для автоматизации разработки Angular приложения.

## Установленные Skills

### 1. 🔌 API Service Generator (`/api-service-gen`)

Автоматическая генерация API сервисов с DTO на основе архитектуры проекта.

**Использование:**
```bash
/api-service-gen <domain-name> [--endpoints=<endpoint1,endpoint2,...>]
```

**Примеры:**
```bash
# Генерация базового CRUD сервиса для пользователей
/api-service-gen user

# Генерация сервиса с кастомными эндпоинтами
/api-service-gen analytics --endpoints=getStats,getReport,exportData
```

**Что генерирует:**
- `src/api/{domain}/{domain}.service.ts` - сервис с HTTP методами
- `src/api/{domain}/models/*.req.ts` - Request DTO
- `src/api/{domain}/models/*.res.ts` - Response DTO

**Особенности:**
- Проверяет `codex/swagger.json` для схем
- Следует стандартам из `codex/api_usage.yaml`
- Использует path aliases (`@api/*`)
- Генерирует типизированные Observable

---

### 2. 🎨 Component Generator (`/component-gen`)

Генерация standalone компонентов с правильными стилями и паттернами.

**Использование:**
```bash
/component-gen <component-name> [--type=page|dialog|card|form] [--feature=<feature-name>]
```

**Примеры:**
```bash
# Генерация страницы профиля
/component-gen user-profile --type=page --feature=dashboard

# Генерация диалога подтверждения
/component-gen confirmation-dialog --type=dialog

# Генерация карточки со статистикой
/component-gen stats-card --type=card --feature=analytics
```

**Типы компонентов:**
- **page** - полноэкранная страница с роутингом
- **dialog** - модальное окно с PrimeNG Dialog
- **card** - переиспользуемая карточка
- **form** - форма с валидацией

**Особенности:**
- OnPush change detection
- Async pipe для подписок
- PrimeNG компоненты
- Стили из `docs/ui-style.md`
- Минималистичный дизайн с белыми поверхностями

---

### 3. 📦 Feature Module Generator (`/feature-gen`)

Генерация полноценного feature модуля со всей инфраструктурой.

**Использование:**
```bash
/feature-gen <feature-name> [--api-domain=<domain>] [--pages=<page1,page2>]
```

**Примеры:**
```bash
# Генерация feature с аналитикой
/feature-gen analytics --api-domain=analytics --pages=dashboard,reports

# Генерация настроек
/feature-gen settings --pages=profile,preferences,security
```

**Что генерирует:**
- Lazy-loaded роуты (`{feature}.routes.ts`)
- Компоненты страниц
- API сервис (опционально)
- Структуру директорий

**Особенности:**
- Интеграция с главным роутером
- Защищённые роуты (auth guards)
- Breadcrumb навигация
- Правильная структура feature

---

### 4. ✅ Architecture Validator (`/arch-validate`)

Валидация кода на соответствие архитектурным правилам проекта.

**Использование:**
```bash
/arch-validate [--scope=api|components|all] [--fix]
```

**Примеры:**
```bash
# Валидация всего проекта
/arch-validate

# Валидация только API слоя
/arch-validate --scope=api

# Валидация и автоисправление компонентов
/arch-validate --scope=components --fix
```

**Проверяет:**
- ✅ HTTP вызовы только в API сервисах
- ✅ OnPush change detection
- ✅ Правильные path aliases
- ✅ Инициализация полей DTO
- ✅ Использование async pipe
- ✅ Соответствие UI стайл гайду

**Автоисправление (`--fix`):**
- Замена relative imports на path aliases
- Добавление инициализации полей DTO
- Добавление OnPush стратегии
- Базовое форматирование

---

## Быстрый старт

### Создание нового feature

```bash
# 1. Генерация feature модуля
/feature-gen notifications --api-domain=notifications --pages=list,details

# 2. Проверка сгенерированного кода
/arch-validate --scope=all

# 3. При необходимости добавление дополнительных компонентов
/component-gen notification-card --type=card --feature=notifications
```

### Добавление нового API endpoint

```bash
# 1. Генерация API сервиса
/api-service-gen analytics --endpoints=getStats,getReport

# 2. Валидация созданного кода
/arch-validate --scope=api
```

### Создание standalone компонента

```bash
# 1. Генерация компонента
/component-gen user-settings-form --type=form --feature=settings

# 2. Проверка соответствия стандартам
/arch-validate --scope=components
```

---

## Интеграция с проектом

Все skills следуют правилам из:

- **CLAUDE.md** - общая архитектура проекта
- **codex/api_usage.yaml** - стандарты API слоя
- **codex/swagger.json** - спецификация backend API
- **docs/ui-style.md** - UI/UX гайдлайны
- **tsconfig.json** - path aliases конфигурация

## Path Aliases

Skills используют следующие алиасы:

```typescript
@api/*              → src/api/*
@shared/components/* → src/app/components/*
@shared/enums/*     → src/app/shared/enums/*
@shared/models/*    → src/app/shared/models/*
@shared/service/*   → src/app/shared/services/*
```

## Архитектурные паттерны

### API Слой
- Все HTTP вызовы в `src/api/`
- Сервисы возвращают `Observable<ResDto>`
- Отдельные файлы для Request и Response DTO
- Стандартные методы: list, getById, create, update, delete

### Компоненты
- Standalone компоненты (Angular 19)
- OnPush change detection
- Async pipe для подписок
- Нет HTTP вызовов в компонентах
- Инициализация данных в ngOnInit

### Стили
- PrimeNG компоненты
- Tailwind CSS классы
- Минималистичный дизайн
- Карточки: `rounded-2xl border border-gray-300 bg-white p-6`
- Кнопки: `p-button-outlined p-button-secondary`

## Troubleshooting

### Skill не найден
```bash
# Проверьте файл skills.json
cat .claude/skills.json

# Убедитесь что skill включён (enabled: true)
```

### Ошибки валидации
```bash
# Запустите валидацию для детального отчёта
/arch-validate --scope=all

# Попробуйте автоисправление
/arch-validate --fix
```

### Проблемы с imports
```bash
# Проверьте path aliases в tsconfig.json
# Все imports должны использовать алиасы, не relative paths
```

## Дополнительные ресурсы

- [Angular 19 Documentation](https://angular.dev)
- [PrimeNG Components](https://primeng.org)
- [Tailwind CSS](https://tailwindcss.com)
- [RxJS Operators](https://rxjs.dev/api)

---

**Версия:** 1.0.0
**Последнее обновление:** 2026-01-20
