# Текущее состояние фронтенда чат-системы

## 1. Технологический стек

| Технология | Версия / Детали |
|---|---|
| **Framework** | Angular 19.2 (standalone components, OnPush change detection) |
| **Language** | TypeScript |
| **State Management** | Angular Signals + RxJS BehaviorSubject/Subject (нет отдельного store) |
| **UI Library** | PrimeNG 19.1.3 (Aura theme) + Tailwind CSS 4.1.4 |
| **Charts** | ngx-echarts (Apache ECharts) |
| **WebSocket** | @microsoft/signalr (SignalR client) |
| **Routing** | Angular Router (lazy-loaded feature modules) |

## 2. Структура проекта (chat-related файлы)

```
src/
├── api/chat/                                   # HTTP API сервис
│   ├── chat.service.ts                         # REST endpoints
│   └── models/
│       ├── chat.res.ts                         # ChatRes
│       ├── chat-by-id.res.ts                   # ChatByIdRes
│       ├── create-chat.req.ts                  # CreateChatReq
│       ├── create-chat.res.ts                  # CreateChatRes
│       ├── create-message.req.ts               # CreateMessageReq
│       ├── message.res.ts                      # MessageRes
│       ├── message-part.res.ts                 # MessagePartRes (discriminated union)
│       ├── message-part.type.ts                # MessagePartType enum
│       └── user-chat-list-item.res.ts          # UserChatListItemRes
├── app/
│   ├── features/chat/
│   │   ├── chat/
│   │   │   ├── chat.component.ts               # Главный компонент чата
│   │   │   ├── chat.component.html             # Шаблон
│   │   │   ├── chat.component.scss             # Стили
│   │   │   └── chat.component.spec.ts          # Тесты
│   │   └── services/
│   │       └── chat.service.ts                 # Mock/demo ChatService (НЕ используется)
│   ├── components/shared/
│   │   ├── chat-table/
│   │   │   ├── chat-table.component.ts         # Таблица в сообщении
│   │   │   ├── chat-table.component.html
│   │   │   ├── chat-table.component.scss
│   │   │   └── chat-table.component.spec.ts
│   │   └── chat-chart/
│   │       ├── chat-chart.component.ts         # График в сообщении
│   │       ├── chat-chart.component.html
│   │       ├── chat-chart.component.scss
│   │       └── chat-chart.component.spec.ts
│   └── shared/
│       ├── services/
│       │   ├── signalr.service.ts              # SignalR connection management
│       │   ├── chat-draft.service.ts           # Draft message persistence
│       │   ├── notification.service.ts         # Toast notifications (PrimeNG)
│       │   ├── current-context.service.ts      # Org/Project/DB context
│       │   └── app-config.service.ts           # Base URL config
│       ├── enums/
│       │   └── message-status.enum.ts          # MessageStatusEnum
│       └── models/
│           ├── widget-action.params.ts         # WidgetActionParams
│           ├── widget-action.res.ts            # WidgetActionRes
│           ├── pagination.params.ts            # PaginationParams
│           └── pagination.res.ts               # PaginationRes<T>
```

## 3. Ключевые компоненты

### 3.1 ChatComponent (главный)

**Путь:** `src/app/features/chat/chat/chat.component.ts`
**Selector:** `app-chat`
**Change Detection:** OnPush

**State (signals):**
```typescript
messages: WritableSignal<PaginationRes<MessageRes>>  // Все сообщения (с пагинацией)
newMessage: string = ''                               // Текст ввода
chatId: string                                        // ID чата (из route params)
projectId: string                                     // ID проекта
orgId: string                                         // ID организации
showSubscriptionDialog = signal(false)                // Видимость диалога подписки
showBoardDialog = signal(false)                       // Видимость диалога доски
selectedMessageId = signal('')                        // ID выбранного сообщения
boardMessageId = signal('')                           // ID для отправки на доску
boardResultKind = signal<'table' | 'chart'>('table')  // Тип результата
```

**Зависимости:**
- `ChatService` (API, `@api/chat/chat.service.ts`) — HTTP запросы
- `SignalrService` — real-time подключение
- `ActivatedRoute` — получение chatId из URL
- `NotificationService` — toast уведомления
- `ChatDraftService` — сохранение черновика
- `CurrentContextService` — контекст организации/проекта

**Ключевые методы:**

| Метод | Строка | Описание |
|---|---|---|
| `constructor()` | :85 | Инициализация: getChatById, initConnection, checkConnection, getMessages |
| `ngOnInit()` | :114 | Восстановление черновика через ChatDraftService |
| `checkConnection()` | :122 | Подписка на isConnected$, при подключении — подписка на события |
| `subOnNewMessage()` | :136 | Обработка нового сообщения: парсинг JSON, добавление в messages |
| `subOnUpdateMessage()` | :156 | Обработка обновления: замена сообщения по id |
| `subOnPartAdded()` | :177 | Обработка новой части: добавление в message.parts |
| `getMessages()` | :205 | Загрузка истории через HTTP API с пагинацией |
| `sendMessage()` | :248 | Отправка через SignalR invoke |
| `copy(text)` | :252 | Копирование в clipboard |
| `scheduleToTelegram()` | :261 | Открытие диалога подписки на Telegram |
| `sendToBoard()` | :289 | Открытие диалога отправки на доску |
| `scrollToBottom()` | :303 | Прокрутка к последнему сообщению |

### 3.2 ChatTableComponent

**Путь:** `src/app/components/shared/chat-table/chat-table.component.ts`
**Selector:** `app-chat-table`

**Inputs:**
```typescript
@Input({required: true}) data: MessagePartResTablePayload  // Данные таблицы
@Input({required: true}) messageId: string
@Input({required: true}) projectId: string
@Input({required: true}) orgId: string
@Input() actions: WidgetActionParams[] = []                 // Кнопки действий
```

**Outputs:**
```typescript
@Output() onActionClick = EventEmitter<WidgetActionRes>     // Клик по действию
```

**Отображение:**
- Заголовок таблицы (`data.title`)
- HTML `<table>` с динамическими колонками из `data.columns`
- Превью данных из `data.tableRef.preview`
- Кнопки действий (board, schedule) под таблицей

### 3.3 ChatChartComponent

**Путь:** `src/app/components/shared/chat-chart/chat-chart.component.ts`
**Selector:** `app-chat-chart`

**Inputs:**
```typescript
@Input({required: true}) data: MessagePartResChartPayload   // Данные графика
@Input({required: true}) messageId: string
@Input({required: true}) projectId: string
@Input({required: true}) orgId: string
@Input() actions: WidgetActionParams[] = []
```

**Outputs:**
```typescript
@Output() onActionClick = EventEmitter<WidgetActionRes>
```

**Логика:**
- `ngOnChanges()` — перестраивает ECharts конфигурацию при изменении данных
- `buildEchartsOption(spec)` — конвертирует spec в EChartsOption
- Поддерживаемые типы: `pie`, `bar`, `line`, `area`
- Использует `ngx-echarts` директиву с `[options]` и `[autoResize]`

### 3.4 Компоненты диалогов

- **CreateSubscriptionDialogComponent** — диалог создания подписки (schedule to Telegram)
- **SendToBoardDialogComponent** — диалог отправки на доску виджетов

## 4. Типы данных

### MessageRes (сообщение)
```typescript
// src/api/chat/models/message.res.ts
export interface MessageRes {
  id: string;
  senderId: string;
  question: string;                    // Вопрос пользователя
  answer?: string | null;             // Текстовый ответ (устаревшее?)
  aiAnswer?: string | null;           // JSON ответ AI (устаревшее?)
  query?: string | null;              // SQL запрос (устаревшее?)
  explanation?: string | null;        // Объяснение (устаревшее?)
  createdAt: string;                  // ISO timestamp
  errorMessage: string;               // Текст ошибки
  status: MessageStatusEnum;          // Статус сообщения
  chatId: number;
  parts?: MessagePartRes[];           // Части ответа (основной формат)
}
```

### MessageStatusEnum
```typescript
// src/app/shared/enums/message-status.enum.ts
export enum MessageStatusEnum {
  Pending = 'Pending',       // Создано, ожидает обработки
  Answering = 'Answering',   // AI обрабатывает
  Success = 'Success',       // Ответ получен
  Failed = 'Failed'          // Ошибка
}
```

### MessagePartType
```typescript
// src/api/chat/models/message-part.type.ts
export enum MessagePartType {
  Text = 'Text',
  Table = 'Table',
  Chart = 'Chart',
  Error = 'Error',
}
```

### MessagePartRes (discriminated union)
```typescript
// src/api/chat/models/message-part.res.ts
interface MessagePartBase {
  id: string;
  messageId: string;
  order: number;
  createdAt: string;
  stepId: string;
}

export type MessagePartRes =
  | (MessagePartBase & { type: MessagePartType.Table; payloadJson: MessagePartResTablePayload })
  | (MessagePartBase & { type: MessagePartType.Text;  payloadJson: MessagePartResTextPayload })
  | (MessagePartBase & { type: MessagePartType.Chart; payloadJson: MessagePartResChartPayload })
  | (MessagePartBase & { type: MessagePartType.Error; payloadJson: MessagePartResTablePayload });
```

### MessagePartResTablePayload
```typescript
export interface MessagePartResTablePayload {
  stepId: string;
  title: string;
  columns: { name: string; type: string }[];
  tableRef: {
    resultId: string;
    preview: (string | number)[][];
    previewLimit: number;
    rowCount: number;
    truncated: boolean;
  };
}
```

### MessagePartResChartPayload
```typescript
export interface MessagePartResChartPayload {
  stepId: string;
  title: string;
  spec: {
    library: 'echarts';
    chartType: 'line' | 'bar' | 'pie' | 'area';
    dataset: {
      columns: string[];
      rows: (string | number | null)[][];
    };
    encoding: {
      x: string;
      y: string[];
      series?: string | null;
    };
    options?: Record<string, unknown>;
  };
}
```

### MessagePartResTextPayload
```typescript
interface MessagePartResTextPayload {
  text: string;
}
```

### Widget Action Types
```typescript
// src/app/shared/models/widget-action.params.ts
export interface WidgetActionParams {
  action: 'board' | 'schedule' | (string & {});
  icon: string;
  disabled?: boolean;
  hide?: boolean;
}

// src/app/shared/models/widget-action.res.ts
export interface WidgetActionRes {
  action: WidgetActionParams['action'];
  data: MessagePartResTablePayload | MessagePartResChartPayload;
  messageId: string;
  projectId: string;
  orgId: string;
}
```

## 5. SignalR Integration

### Инициализация (`signalr.service.ts`)

```typescript
// Константы событий
const SIGNALR_HUBS = { CHAT: '/hubs/chat' };

const SIGNALR_EVENTS = {
  // Server → Client
  NEW_MESSAGE: 'newMessage',
  UPDATE_MESSAGE: 'updateMessage',
  STEP_COMPLETED: 'stepCompleted',
  TABLE_PREVIEW: 'tablePreview',
  PART_ADDED: 'messagePartAdded',

  // Client → Server
  JOIN_CHAT_GROUP: 'JoinChatGroup',
  SEND_MESSAGE: 'SendMessage',
  LEAVE_CHAT_GROUP: 'LeaveChatGroup'
};
```

### Подключение (`startConnection`, строка :55)

```typescript
this.hubConnection = new signalR.HubConnectionBuilder()
  .withUrl(this.connectionUrl, {
    accessTokenFactory: () => this.authService.getToken() ?? '',
  })
  .withAutomaticReconnect()
  .build();

// После подключения:
// 1. invoke('JoinChatGroup', chatId)
// 2. subscribeToEvents()
// 3. connected.next(true)
```

### Обработчики событий (Server → Client)

```typescript
// 1. Новое сообщение
connection.on('newMessage', (res: MessageRes) => {
  // Сообщение (question + статус Answering) приходит сразу после отправки
  // Потом обновляется через updateMessage
  this.newMessage$.next(res);
});

// 2. Обновление сообщения (смена статуса, добавление ответа)
connection.on('updateMessage', (res: MessageRes) => {
  // Приходит когда: статус меняется, errorMessage появляется,
  // или ответ полностью готов (Success/Failed)
  this.updateMessage$.next(res);
});

// 3. Добавление части ответа (streaming)
connection.on('messagePartAdded', (res: MessagePartRes) => {
  // Приходит для каждой части (текст, таблица, график)
  // по мере генерации ответа AI
  this.partAdded$.next(res);
});

// 4. Завершение шага (не используется в компоненте)
connection.on('stepCompleted', (res: MessageRes) => {
  this.stepCompleted$.next(res);
});

// 5. Превью таблицы (не используется в компоненте)
connection.on('tablePreview', (res: MessageRes) => {
  this.tablePreview$.next(res);
});
```

### Отправка сообщений (Client → Server)

```typescript
// signalr.service.ts:159
sendMessage(chatId: string, message: string): void {
  this.hubConnection.invoke('SendMessage', chatId, message)
    .then(() => console.log('Message sent successfully'))
    .catch(err => console.error('Error sending message:', err));
}
```

### Reconnect логика

```typescript
// Встроенная: .withAutomaticReconnect()
// + обработчики статуса:
hubConnection.onreconnected(() => connected.next(true));
hubConnection.onreconnecting(() => connected.next(false));
hubConnection.onclose(() => connected.next(false));
```

### RxJS Subjects (внутренний state)

```typescript
private connected    = new BehaviorSubject<boolean>(false);
private newMessage$  = new Subject<MessageRes>();
private updateMessage$ = new Subject<MessageRes>();
private stepCompleted$ = new Subject<MessageRes>();
private tablePreview$  = new Subject<MessageRes>();
private partAdded$     = new Subject<MessagePartRes>();
```

## 6. State Management

### Архитектура: Component-level Signals + Service-level RxJS

Нет отдельного store (Redux/NgRx/NGXS). Состояние хранится:

1. **В ChatComponent (signals):**
```typescript
{
  messages: WritableSignal<PaginationRes<MessageRes>>,  // Все сообщения
  newMessage: string,                                     // Input text
  chatId: string,
  projectId: string,
  orgId: string,
  showSubscriptionDialog: signal(false),
  showBoardDialog: signal(false),
  // ... прочие UI-состояния
}
```

2. **В SignalrService (BehaviorSubject/Subject):**
```typescript
{
  connected: BehaviorSubject<boolean>,    // Статус подключения
  newMessage$: Subject<MessageRes>,       // Поток новых сообщений
  updateMessage$: Subject<MessageRes>,    // Поток обновлений
  partAdded$: Subject<MessagePartRes>,    // Поток новых частей
  stepCompleted$: Subject<MessageRes>,    // (не используется в UI)
  tablePreview$: Subject<MessageRes>,     // (не используется в UI)
}
```

3. **В ChatDraftService:**
```typescript
{
  draft$: BehaviorSubject<string | null>  // Черновик сообщения
}
```

4. **В CurrentContextService:**
```typescript
{
  organization$: BehaviorSubject<OrganizationRes | null>,
  project$: BehaviorSubject<ProjectRes | null>,
  database$: BehaviorSubject<DataBaseListItemRes | null>,
}
```

### Обновление при событиях SignalR

```
SignalR event → Subject.next(data) → Component subscribes → signal.update()
```

- `newMessage` → `messages.update(prev => { items.push(newMsg) })`
- `updateMessage` → `messages.update(prev => { items.map(replace by id) })`
- `partAdded` → `messages.update(prev => { find msg, push part })`

## 7. UI/UX Паттерны

### User сообщение
- Справа (`align-items: flex-end`)
- Светло-голубой фон (`bg-blue-50` / `#eff6ff`)
- Максимальная ширина 70% (85% на мобильных)
- Показывает timestamp (`hh:mm`)
- Анимация появления: `messageSlideIn` (slide up + fade in, 0.3s)

### Bot сообщение
- Слева (по умолчанию)
- Белый фон
- Каждая часть (text/table/chart) — отдельный bubble
- Показывает индекс части: "1/3", "2/3" и т.д.
- Таблицы и графики — на полную ширину (`w-100`)

### Процесс "бот думает"
- CSS spinner (не typing dots) — анимация из 8 точек с rotation
- Цвет: `#474bff`
- Показывается когда `message.status === MessageStatusEnum.Answering`
- Располагается под последним сообщением

### Таблицы
- Простой HTML `<table>` (НЕ PrimeNG Table)
- Серый заголовок (`#d8d8d8`)
- Только preview данных (no pagination within table)
- Информация о truncated / rowCount в `tableRef`
- Кнопки действий: "Send to Board", "Schedule"

### Графики (ECharts)
- Aspect ratio: 16/9, min height: 240px
- Поддерживаемые типы: line, bar, pie, area
- Auto-resize при изменении окна
- Fallback: "Chart data is empty"

### Ошибки
- Toast notification через `NotificationService.showError()` (PrimeNG MessageService)
- При ошибке в `updateMessage`: показывает `errorMessage` как toast
- При ошибке в `partAdded` (type === Error): показывает `payloadJson` как toast
- Нет inline error display в самом сообщении

### Input
- Rounded input bar (border-radius: 25px)
- Кнопка отправки — круглая, градиент синий (#3B82F6 → #2563EB)
- Disabled когда `newMessage.trim()` пустой
- Enter для отправки

## 8. Жизненный цикл сообщения (UI)

```
1. Пользователь печатает текст в input
   └─ [(ngModel)]="newMessage" двусторонний binding

2. Нажимает Enter или кнопку "Send"
   └─ signalrService.sendMessage(chatId, newMessage)
   └─ ПРОБЛЕМА: newMessage НЕ очищается после отправки!

3. Сервер отправляет 'newMessage' event
   └─ MessageRes с question, status: 'Answering', parts: []
   └─ UI добавляет сообщение в messages signal
   └─ Показывается вопрос пользователя (голубой bubble)
   └─ Показывается CSS spinner (Answering status)

4. Сервер генерирует ответ и шлёт 'messagePartAdded' events
   └─ Каждая часть (Text/Table/Chart) добавляется к message.parts
   └─ UI рендерит части по мере получения
   └─ Spinner продолжает крутиться (статус всё ещё Answering)

5. Сервер завершает и шлёт 'updateMessage' event
   └─ MessageRes с status: 'Success' (или 'Failed')
   └─ UI заменяет сообщение целиком
   └─ Spinner исчезает
   └─ Если Failed — показывается toast с ошибкой

6. Scroll to bottom после каждого обновления (setTimeout 10ms)
```

## 9. Существующие фичи

| Фича | Статус | Детали |
|---|---|---|
| Streaming ответов (parts) | ✅ Есть | Parts приходят постепенно через SignalR `messagePartAdded` |
| Retry на ошибку | ❌ Нет | Нет кнопки retry для Failed сообщений |
| Edit сообщения | ❌ Нет | |
| Копирование текста | ✅ Есть | `copy(text)` → `navigator.clipboard.writeText` |
| Экспорт таблиц | ❌ Нет | Только preview данных |
| Send to Board | ✅ Есть | Через `SendToBoardDialogComponent` |
| Schedule to Telegram | ✅ Есть | Через `CreateSubscriptionDialogComponent` |
| Сохранение черновика | ✅ Есть | `ChatDraftService` (в памяти, не localStorage) |
| Тёмная тема | ❌ Нет | |
| Мобильная версия | ✅ Частично | Media query для < 768px (только размеры) |
| Пагинация истории | ✅ Есть | `PaginationParams` (page, limit=7) |
| Auto-reconnect | ✅ Есть | `.withAutomaticReconnect()` |
| Индикация подключения | ✅ Частично | `isConnected$` в сервисе, но НЕ отображается в UI |
| Markdown в ответах | ❌ Нет | Текст рендерится как plain text |

## 10. Проблемные места

### Баги

1. **Input не очищается после отправки** (`chat.component.ts:248-250`)
   ```typescript
   sendMessage(): void {
     this.signalrService.sendMessage(this.chatId, this.newMessage)
     // this.newMessage = '' — НЕТ!
   }
   ```

2. **Memory leak: подписки на SignalR не отписываются** (`chat.component.ts:136-203`)
   - `subOnNewMessage()`, `subOnUpdateMessage()`, `subOnPartAdded()` создают подписки через `.subscribe()`
   - Эти подписки НЕ добавляются в `this.subscription`
   - При уничтожении компонента они не отменяются

3. **Повторные подписки при reconnect** (`chat.component.ts:122-134`)
   - `checkConnection()` вызывает `subOnNewMessage/subOnUpdateMessage/subOnPartAdded` каждый раз при reconnect
   - Нет проверки на уже существующие подписки → дублирование обработчиков

4. **disconnect() не вызывается** (`chat.component.ts:244-246`)
   - `ngOnDestroy` вызывает `this.subscription.unsubscribe()` но НЕ `signalrService.disconnect()`
   - Соединение остаётся открытым после навигации прочь

5. **Deep clone через JSON.parse(JSON.stringify)** (`chat.component.ts:143`)
   - Неоптимально для больших массивов сообщений
   - Теряет Date объекты и другие non-JSON типы

### Дублирование логики

6. **Двойной парсинг payloadJson** — парсится и в `ChatService.getMessages()` (`api/chat/chat.service.ts:40-42`) и в `subOnNewMessage()` / `subOnUpdateMessage()` / `subOnPartAdded()` (`chat.component.ts:141, 164, 189`)

7. **Два ChatService** — один в `src/api/chat/chat.service.ts` (реальный HTTP), другой в `src/app/features/chat/services/chat.service.ts` (mock с хардкодом). Mock импортирует типы `ChatState` и `Message` из компонента, но эти типы НЕ экспортируются из компонента → потенциальная ошибка компиляции.

### Hardcoded значения

8. **Цвета в SCSS** — `#474bff` (spinner), `#eff6ff` (user msg), `#3B82F6` (button) — не используются PrimeNG design tokens
9. **Пагинация** — `limit: 7` захардкожен в `PaginationParams`
10. **console.log** повсюду — `chat.component.ts:140, 160, 181, 190`, `signalr.service.ts:71, 122`, `api/chat/chat.service.ts:38`

### Отсутствующее

11. **Нет error boundary** — ошибки в рендеринге MessagePart не перехватываются
12. **Нет loading state** для начальной загрузки сообщений
13. **Нет empty state** для пустого чата
14. **stepCompleted и tablePreview** — обработчики зарегистрированы в SignalrService, но НЕ подключены в ChatComponent
15. **Нет обработки Error типа MessagePart** в шаблоне — `@switch` не имеет `@case (messagePartType.Error)`

### Race conditions

16. **Конструктор vs ngOnInit** — `getChatById`, `initConnection`, `getMessages` вызываются в конструкторе. `getChatById` async, но `initConnection` и `getMessages` не ждут его завершения → `projectId` и `orgId` могут быть пустыми когда компонент начинает работать.

## 11. Что нужно добавить для логики "думающего аналитика"

### Новые компоненты

1. **ThinkingStepsComponent**
   - Отображение фаз размышления AI: "Анализирую запрос", "Строю SQL", "Проверяю данные"
   - Визуализация прогресса (stepper / timeline)
   - Интегрируется через уже существующее событие `stepCompleted` (пока не используется)

2. **ClarificationDialogComponent**
   - Показывать вопросы для уточнения от AI
   - Кнопки выбора вариантов ответа
   - Inline в потоке сообщений (не модальное окно)

3. **PreflightWarningsComponent**
   - Предупреждения перед выполнением запроса
   - Confirm/Cancel actions
   - Иконки для типов предупреждений (data loss, performance, etc.)

4. **SuggestionChipsComponent**
   - Кликабельные предложения следующих вопросов
   - Горизонтальный скролл chips

### Расширение существующих типов

5. **Новые MessagePartType значения:**
   ```typescript
   enum MessagePartType {
     Text = 'Text',
     Table = 'Table',
     Chart = 'Chart',
     Error = 'Error',
     // Новые:
     ThinkingStep = 'ThinkingStep',
     Clarification = 'Clarification',
     Warning = 'Warning',
     Suggestion = 'Suggestion',
   }
   ```

6. **Новые SignalR события:**
   ```typescript
   SIGNALR_EVENTS = {
     // существующие...
     // новые:
     INTENT_ANALYZED: 'intentAnalyzed',
     CLARIFICATION_NEEDED: 'clarificationNeeded',
     PREFLIGHT_WARNING: 'preflightWarning',
     EDGE_CASE_DETECTED: 'edgeCaseDetected',
   }
   ```

7. **Новые MessageStatus значения (опционально):**
   ```typescript
   enum MessageStatusEnum {
     // существующие...
     Analyzing = 'Analyzing',      // AI анализирует intent
     Clarifying = 'Clarifying',    // Ожидает уточнения от пользователя
     Confirming = 'Confirming',    // Ожидает подтверждения пользователя
   }
   ```

### Подключение неиспользуемых событий

8. **stepCompleted** — уже зарегистрирован в SignalrService, нужно подключить в ChatComponent для отображения шагов
9. **tablePreview** — аналогично, подключить для показа preview до полной загрузки

## 12. Рекомендации по интеграции

### Архитектурные

1. **Использовать существующий ChatComponent** — расширить, не создавать новый
2. **Добавить новые case в @switch** шаблона для новых MessagePartType
3. **Подключить `stepCompleted` и `tablePreview`** — они уже есть в SignalrService
4. **Вынести state management** — рассмотреть создание `ChatStateService` (facade pattern, как в scripts feature) для:
   - Централизации логики обновления messages
   - Управления новыми состояниями (analyzing, clarifying)
   - Отделения бизнес-логики от компонента

### Обязательные фиксы перед интеграцией

5. **Исправить memory leak** — добавить подписки в `this.subscription` или использовать `takeUntil(destroy$)`
6. **Вызывать `disconnect()`** в `ngOnDestroy`
7. **Очищать input** после `sendMessage()`
8. **Убрать дублирование парсинга** `payloadJson`
9. **Предотвратить повторные подписки** при reconnect

### UI

10. **Добавить отображение Error part** в шаблоне (сейчас нет `@case` для Error)
11. **Показывать статус подключения** — использовать `isConnected$` для UI индикатора
12. **Добавить Markdown рендеринг** для текстовых ответов (marked / ngx-markdown)
13. **Добавить loading skeleton** для начальной загрузки
14. **Добавить empty state** для нового чата
