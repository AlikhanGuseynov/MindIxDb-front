# Реализация фронтенда "думающего аналитика"

## Обзор

Реализована поддержка 6-фазной логики агента на Angular фронтенде чат-системы. Бэкенд теперь работает в фазах: анализ намерений → pre-flight проверки → планирование → выполнение → формирование ответа → обновление контекста. Фронтенд отображает каждую фазу визуально.

## Созданные файлы

### Типы и интерфейсы

| Файл | Описание |
|---|---|
| `src/app/shared/enums/agent-phase.enum.ts` | Enum `AgentPhase` с фазами: Idle, Analyzing, Preflight, Planning, Executing, Validating, Completed |
| `src/api/chat/models/agent-events.ts` | Интерфейсы для новых SignalR событий: `IntentAnalyzedEvent`, `ClarificationNeededEvent`, `PreflightWarningEvent`, `PreflightBlockedEvent`, `EdgeCaseDetectedEvent`, `UpdateStatusEvent` |

### Компоненты

| Компонент | Путь | Назначение |
|---|---|---|
| **ClarificationPromptComponent** | `src/app/features/chat/components/clarification-prompt/` | Отображение уточняющих вопросов от AI. Кликабельные вопросы + текстовый ввод для ответа |
| **PreflightWarningsComponent** | `src/app/features/chat/components/preflight-warnings/` | Отображение предупреждений (оранжевый) и блокеров (красный). Переключение через Input `isBlocked` |
| **SuggestionsComponent** | `src/app/features/chat/components/suggestions/` | Кликабельные чипы-предложения. При клике автоматически отправляют вопрос в чат |
| **EdgeCaseNotesComponent** | `src/app/features/chat/components/edge-case-notes/` | Collapsible блок информационных примечаний о найденных edge cases |
| **AgentPhaseIndicatorComponent** | `src/app/features/chat/components/agent-phase-indicator/` | Визуальный индикатор текущей фазы работы агента с пульсирующей анимацией |

## Изменённые файлы

| Файл | Что изменилось |
|---|---|
| `src/api/chat/models/message.res.ts` | Добавлены поля: `suggestions`, `warnings`, `edgeCaseNotes`, `needsClarification`, `clarificationQuestions`, `agentPhase` |
| `src/app/shared/services/signalr.service.ts` | Добавлены 6 новых Subject/Observable и обработчиков: `intentAnalyzed`, `clarificationNeeded`, `preflightWarning`, `preflightBlocked`, `edgeCaseDetected`, `updateStatus` |
| `src/app/features/chat/chat/chat.component.ts` | Интеграция всех новых компонентов + обработчиков SignalR + исправление багов |
| `src/app/features/chat/chat/chat.component.html` | Добавлены секции для clarification, warnings, error, edge-case-notes, suggestions, agent-phase-indicator |
| `src/app/features/chat/chat/chat.component.scss` | Добавлен стиль `.error-content`, улучшен `.typing-indicator` |

## Исправленные баги

1. **Memory leak** — Заменён `Subscription` на `destroy$ = new Subject<void>()` + `takeUntil(this.destroy$)` на всех подписках
2. **disconnect() не вызывался** — Добавлен `this.signalrService.disconnect()` в `ngOnDestroy()`
3. **Input не очищался** — `sendMessage()` теперь очищает `this.newMessage = ''` после отправки
4. **Повторные подписки при reconnect** — Добавлен флаг `subscribed` для предотвращения дублирования
5. **Deep clone через JSON.stringify** — Заменён на immutable spread `{...prev, items: [...prev.items, res]}`
6. **Отсутствие @case для Error** — Добавлен `@case (messagePartType.Error)` в шаблон
7. **Мутация state** — `subOnPartAdded` теперь создаёт новые объекты вместо мутации `ms.parts?.push()`

## Новые SignalR события

| Событие | Subject в SignalrService | Как используется в ChatComponent |
|---|---|---|
| `intentAnalyzed` | `onIntentAnalyzed$()` | Подписка в SignalR service, готово к использованию |
| `clarificationNeeded` | `onClarificationNeeded$()` | Обновляет сообщение: `needsClarification=true`, показывает ClarificationPrompt |
| `preflightWarning` | `onPreflightWarning$()` | Добавляет `warnings` и `suggestions` к сообщению |
| `preflightBlocked` | `onPreflightBlocked$()` | Устанавливает `status=Failed`, показывает blockers через PreflightWarnings (красный) |
| `edgeCaseDetected` | `onEdgeCaseDetected$()` | Добавляет `note` в `edgeCaseNotes` массив сообщения |
| `updateStatus` | `onUpdateStatus$()` | Обновляет `agentPhase` signal → отображается через AgentPhaseIndicator |

## Порядок отображения в сообщении

```
1. Вопрос пользователя (голубой bubble)
2. ClarificationPrompt (если needsClarification, жёлтая рамка)
3. PreflightWarnings (оранжевая/красная рамка)
4. Message Parts (Text, Table, Chart, Error)
5. EdgeCaseNotes (голубой collapsible блок)
6. Suggestions (кликабельные чипы, только при status=Success)
```

При status=Answering показывается AgentPhaseIndicator + spinner.

## Как тестировать

### Без бэкенда (проверка UI)

Можно временно добавить тестовые данные в `getMessages()` для проверки компонентов:

```typescript
// В chat.component.ts, в getMessages(), после this.messages.set(res):
this.messages.update(prev => ({
  ...prev,
  items: prev.items.map((m, i) => i === prev.items.length - 1 ? {
    ...m,
    warnings: ['Ожидается ~5000 строк'],
    suggestions: ['Сравнить с декабрём?', 'Показать динамику?'],
    edgeCaseNotes: ['5 регионов без данных'],
  } : m)
}));
```

### С бэкендом

1. **Неоднозначный вопрос** → "Покажи продажи" → ожидается `clarificationNeeded` → ClarificationPrompt
2. **Pre-flight warning** → "Покажи все транзакции" → ожидается `preflightWarning` → оранжевый блок
3. **Pre-flight blocked** → данные недоступны → ожидается `preflightBlocked` → красный блок
4. **Edge case** → "Топ-10 по продажам" → ожидается `edgeCaseDetected` → голубой блок
5. **Suggestions** → любой успешный ответ → ожидается `suggestions` в `updateMessage` → кликабельные чипы

## Цветовая схема

| Элемент | Цвет фона | Цвет рамки | Цвет текста |
|---|---|---|---|
| Clarification | `#fffbeb` (amber-50) | `#f59e0b` (amber-500) | `#92400e` (amber-900) |
| Warning | `#fff7ed` (orange-50) | `#fb923c` (orange-400) | `#9a3412` (orange-900) |
| Blocker | `#fef2f2` (red-50) | `#ef4444` (red-500) | `#991b1b` (red-900) |
| Edge case note | `#eff6ff` (blue-50) | `#93c5fd` (blue-300) | `#1e40af` (blue-800) |
| Suggestion chip | `#eff6ff` (blue-50) | `#93c5fd` (blue-300) | `#1d4ed8` (blue-700) |
| Phase indicator | `#f0f9ff` (sky-50) | `#bae6fd` (sky-200) | `#0369a1` (sky-700) |

## Graceful degradation

Все новые компоненты рендерятся условно (`@if`). Если бэкенд не отправляет новые события — фронтенд работает точно как раньше. Новые поля `MessageRes` опциональны (`?`).

## Будущие улучшения

1. **Markdown рендеринг** — для текстовых ответов (ngx-markdown)
2. **Loading skeleton** — для начальной загрузки сообщений
3. **Empty state** — для нового пустого чата
4. **Retry button** — для Failed сообщений
5. **Индикатор подключения** — использовать `isConnected$` для UI
6. **Оптимизация рендеринга** — `trackBy` для message parts, виртуальный скролл
7. **Вынести state** — ChatStateService (facade pattern) для централизации бизнес-логики
