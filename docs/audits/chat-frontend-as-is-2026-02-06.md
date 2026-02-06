# 1. Meta
- Дата аудита: 2026-02-06
- Ветка: `work`
- Commit (на момент аудита): `126c615`
- Окружение фронта: Angular SPA, `environment.baseUrl = http://localhost:5135`
- Формат: аудит только текущего поведения (as-is), без изменений кода

# 2. Scope
Анализировались файлы, где найдены фактические связи с чатом, сообщениями, realtime, рендерингом таблиц/графиков, созданием чата и действиями “из сообщения”.

Ключевые директории и файлы:
- `src/app/features/chat/chat/*`
- `src/api/chat/*`
- `src/app/shared/services/signalr.service.ts`
- `src/app/shared/services/chat-draft.service.ts`
- `src/app/shared/services/current-context.service.ts`
- `src/app/shared/services/notification.service.ts`
- `src/app/shared/interceptors/auth.interceptor.ts`
- `src/app/core/interceptors/error.interceptor.ts`
- `src/app/components/shared/chat-table/*`
- `src/app/components/shared/chat-chart/*`
- `src/app/components/shared/create-subscription-dialog/*`
- `src/app/features/boards/components/send-to-board-dialog/*`
- `src/api/subscriptions/*`
- `src/api/board-widgets/*`
- `src/app/components/layout/sidebar/*`
- `src/app/features/main/main-page/main-page.component.ts`
- `src/app/features/project/project-by-id/project-by-id.component.ts`
- `src/app/app.routes.ts`
- `src/app/shared/services/app-config.service.ts`
- `src/environments/environments.ts`

# 3. Architecture map
| Layer | Files | Responsibility |
|---|---|---|
| Chat page UI | `src/app/features/chat/chat/chat.component.{ts,html,scss}` | Экран чата: загрузка истории, подписка на realtime, рендер message parts, input отправки, автоскролл, открытие диалогов действий. |
| Chat HTTP API | `src/api/chat/chat.service.ts`, `src/api/chat/models/*` | CRUD-вызовы по чатам/сообщениям и DTO контрактов (`createChat`, `getMessages`, `getChatById`, `getMyChats`, `getByOrganization`). |
| Realtime transport | `src/app/shared/services/signalr.service.ts` | Подключение к SignalR hub, join группы чата, send message, проксирование server events в RxJS streams. |
| Message part renderers | `src/app/components/shared/chat-table/*`, `src/app/components/shared/chat-chart/*` | Визуализация `Table` и `Chart` частей ответа; эмит action-кнопок (board/schedule). |
| Message actions dialogs | `src/app/components/shared/create-subscription-dialog/*`, `src/app/features/boards/components/send-to-board-dialog/*` | “Schedule to Telegram” и “Send to Board” из результатов сообщения. |
| Navigation / chat switching | `src/app/components/layout/sidebar/*` | Раздел “Recent chats”, пагинация списка чатов, переход в конкретный чат. |
| Chat creation entry points | `src/app/features/main/main-page/main-page.component.ts`, `src/app/features/project/project-by-id/project-by-id.component.ts` | Создание чата и навигация на route чата; передача draft текста при старте из Main page. |
| Shared context/draft/notifications | `src/app/shared/services/current-context.service.ts`, `src/app/shared/services/chat-draft.service.ts`, `src/app/shared/services/notification.service.ts` | Контекст org/project/database, одноразовый draft сообщения, toast-нотификации. |
| HTTP cross-cutting | `src/app/shared/interceptors/auth.interceptor.ts`, `src/app/core/interceptors/error.interceptor.ts`, `src/app/app.config.ts` | Добавление auth/lang headers; единая обработка HTTP ошибок и редирект на login при 401. |
| Runtime config | `src/app/shared/services/app-config.service.ts`, `src/environments/environments.ts` | Базовый URL API и, косвенно, URL SignalR hub (`baseUrl + /hubs/chat`). |
| Legacy/alternate chat state | `src/app/features/chat/services/chat.service.ts` | Локальный мок-чат через `BehaviorSubject` (симуляция статусов/бота); прямых вызовов из текущего chat route не найдено. |

# 4. User flows (as-is)
## 4.1 Open chat
1. Route: `/chat/:chatId` (`app.routes.ts`).
2. В `ChatComponent` берётся `chatId` из `ActivatedRoute.snapshot.params`.
3. Вызывается `chatService.getChatById(chatId)` для получения `projectId` и `organizationId`.
4. На основании ответа обновляется `CurrentContextService`: `setOrganization`, `setProject`.
5. Инициализируется SignalR connection через `signalrService.startConnection(chatId)`.
6. Выполняется загрузка истории: `chatService.getMessages(chatId, pagination)` с дефолтом `page=1, limit=7`.
7. Для первой страницы сообщения реверсятся и скролл переводится вниз.

## 4.2 Send message
1. Input: `<input [(ngModel)]="newMessage" ...>`.
2. Триггеры: Enter (`keydown.enter`) и кнопка отправки (`click`).
3. Кнопка disabled только если `!newMessage.trim()`.
4. Метод `sendMessage()` вызывает `signalrService.sendMessage(chatId, newMessage)`.
5. Локального optimistic append в `ChatComponent.sendMessage()` нет.
6. Очистка `newMessage` после отправки в `ChatComponent` не найдена.

## 4.3 Receive answer
1. После подключения `checkConnection()` подписывает обработчики на события:
   - `onNewMessage$`
   - `onUpdateMessage$`
   - `onPartAdded$`
2. `newMessage`: сообщение добавляется в конец `messages.items`, `total++`, затем скролл вниз.
3. `updateMessage`: полная замена сообщения по `id` через `map`; при `errorMessage` показывается toast error.
4. `messagePartAdded`: part добавляется в `ms.parts` текущего сообщения (сопоставление по `ms.id === res.id`), затем скролл вниз.
5. Перед рендером делается `JSON.parse` для `payloadJson` частей (и в HTTP слое, и в realtime обработчиках).

## 4.4 Error flow
- Ошибка в `messagePartAdded` для `type === Error` показывает `notificationService.showError(res.payloadJson as string)`.
- Ошибка в `updateMessage` показывает `notificationService.showError(res.errorMessage)`.
- Общие HTTP ошибки проходят через `errorInterceptor` (статус-коды 0/400/401/403/404/500/default) и показываются как toast.
- Для 401 выполняется `router.navigate(['/auth/login'])`.

## 4.5 Reconnect
- SignalR создаётся с `.withAutomaticReconnect()`.
- Обработчики:
  - `onreconnecting` -> `connected=false`
  - `onreconnected` -> `connected=true`
  - `onclose` -> `connected=false`
- В `ChatComponent.checkConnection()` при `connected=true` повторно вызываются подписки на message streams.
- Явного leave/rejoin группы на reconnected в коде не найдено.

## 4.6 Switch chats
- Sidebar загружает `getMyChats(page,limit)` и отображает “Recent chats”.
- Клик по чату ведёт на `/organization/:orgId/project/:projectId/chat/:id`.
- Route definition чата в приложении: `/chat/:chatId`.
- В проектной странице есть переходы на `/chat/:chatId`.
- Единая нормализация маршрутов для всех переходов не найдена (используются оба формата ссылок).

# 5. State management (as-is)
## 5.1 Где хранится state
- В `ChatComponent`:
  - `newMessage: string`
  - `messages: WritableSignal<PaginationRes<MessageRes>>`
  - `pagination: PaginationParams`
  - UI-сигналы диалогов и selected IDs.
- В `SignalrService`: `BehaviorSubject<boolean> connected`, `Subject`-стримы по событиям.
- В shared-сервисах:
  - `ChatDraftService`: `BehaviorSubject<string|null>` (одноразовое consume).
  - `CurrentContextService`: 3 BehaviorSubject (organization/project/database).

## 5.2 Ключевые модели
- `MessageRes`: id, senderId, question, answer?, aiAnswer?, query?, explanation?, createdAt, errorMessage, status, chatId, parts?.
- `MessagePartRes` union:
  - `Text` -> `{text}`
  - `Table` -> `{stepId,title,columns[],tableRef{resultId,preview,previewLimit,rowCount,truncated}}`
  - `Chart` -> `{stepId,title,spec{library,chartType,dataset,encoding,options?}}`
  - `Error` -> типизирован как `MessagePartResTablePayload`.
- `PaginationRes<T>`: `items,total,page,limit`.
- `MessageStatusEnum`: `Pending|Answering|Success|Failed`.

## 5.3 Обновление state
- После отправки сообщения: локальный список не меняется напрямую; ожидается серверный realtime event.
- После `newMessage`: append + increment total.
- После `updateMessage`: replace по message id.
- После `partAdded`: push новой part в найденное сообщение.
- После ошибки: toast; структура `messages` при ошибке не очищается.

## 5.4 Кэш / draft / reload
- Draft есть: `ChatDraftService.setDraft(prompt)` при создании чата из Main page, и `consumeDraft()` в `ChatComponent.ngOnInit`.
- Персистентный storage draft (localStorage/indexedDB) не найден.
- Автовосстановление истории после перезагрузки обеспечивается HTTP `getMessages(page=1,limit=7)`.
- Подгрузка следующих страниц в UI-триггерах чата не найдена (метод `getMessages` поддерживает `pagination.page>1`, но кнопки/scroll trigger в chat template не найдено).

# 6. HTTP API contracts (as-is)
## 6.1 Chat endpoints
Base: `${baseUrl}/api/chat`

1. `POST /api/chat`
   - Req `CreateChatReq`: `{ projectId: string|null, databaseId: string|null }`
   - Res `CreateChatRes`: `{ chatId: string }`

2. `GET /api/chat/{chatId}/messages?page&limit`
   - Req query: `PaginationParams {page:number,limit:number}`
   - Res `PaginationRes<MessageRes>`
   - Доп. обработка на фронте: для каждого `message.parts[*].payloadJson` делается `JSON.parse(...)`.

3. `POST /api/chat/{chatId}/messages`
   - Req `CreateMessageReq`: `{ question: string|null }`
   - Res `void`
   - В текущем ChatComponent не используется; отправка идёт через SignalR.

4. `GET /api/chat/{chatId}`
   - Res `ChatByIdRes`: `{ projectId: string, organizationId: string }`

5. `GET /api/chat/by-organization/{orgId}?page&limit&projectId&databaseId`
   - Res `ChatRes[]`

6. `GET /api/chat/my?page&limit`
   - Res `UserChatListItemRes[]`

## 6.2 Endpoint’ы, используемые как action из chat messages
1. `POST /api/projects/{projectId}/subscriptions/from-message`
   - Req `CreateSubscriptionFromMessageReqDto`:
     `{messageId,name,telegramConnectionId,scheduleType,intervalMinutes,timeOfDayMinutes,dayOfWeek,timezone,isEnabled?,dedupEnabled?}`
   - Res `SubscriptionSafeResDto`

2. `GET /api/projects/{projectId}/telegram-connections`
   - Res `TelegramConnectionResDto[]`

3. `POST /api/organizations/{orgId}/boards/{boardId}/widgets/from-message`
   - Req `SendFromMessageReq`: `{ messageId: string, resultKind: string|null, title: string|null }`
   - Res `BoardWidgetRes`

## 6.3 Ошибки, retry, timeout, headers
- Retry политика для chat HTTP не найдена.
- Timeout политика для chat HTTP не найдена.
- `AuthInterceptor` добавляет:
  - `accept-language` из `document.documentElement.lang` (fallback `en`)
  - `Authorization: Bearer <token>` при наличии токена.
- `errorInterceptor` мапит статусы в текст и показывает toast.
- Специализированный парсинг `CustomException -> CustomError[]` для chat API не найден.

# 7. Realtime contracts (as-is)
## 7.1 Hub URL
- Hub URL строится как `${environment.baseUrl}/hubs/chat`.
- В текущем `environment`: `http://localhost:5135/hubs/chat`.

## 7.2 Client -> Server methods
- `JoinChatGroup(chatId)` после успешного start connection.
- `SendMessage(chatId, message)` при отправке.
- Константа `LeaveChatGroup` определена, вызов не найден.

## 7.3 Server -> Client events
- `newMessage` -> payload `MessageRes`
- `updateMessage` -> payload `MessageRes`
- `messagePartAdded` -> payload `MessagePartRes`
- Также объявлены/проксируются, но в ChatComponent не используются:
  - `stepCompleted` -> `MessageRes`
  - `tablePreview` -> `MessageRes`

## 7.4 Correlation с chat/message/step
- Chat scope: через `JoinChatGroup(chatId)`.
- Message scope:
  - `updateMessage`: сопоставление по `message.id`.
  - `messagePartAdded`: в компоненте сопоставление выполняется по `ms.id === res.id`.
- Step scope:
  - В payload table/chart есть `stepId`.
  - Специальной структуры state для step lifecycle в chat UI не найдено.

# 8. Rendering system (as-is)
## 8.1 Что рендерится
- Message wrapper отображается только если `message.question || message.answer || message.query || message.explanation`.
- User question рендерится как текст в bubble.
- Ответы рендерятся по `message.parts` через switch:
  - `Text` -> plain text `item.payloadJson.text`
  - `Table` -> `app-chat-table`
  - `Chart` -> `app-chat-chart`
  - `Error` отдельного визуального блока в шаблоне нет (ошибка уходит в toast при realtime обработке)

## 8.2 Markdown/sql/code/table/chart/attachments/actions
- Markdown renderer не найден.
- Отдельный code block renderer не найден.
- SQL renderer как отдельный блок не найден.
- Table renderer: HTML table на `tableRef.preview`; при пустом preview — "Нет данных".
- Chart renderer: ECharts (`ngx-echarts`), поддерживаемые типы `line|bar|pie|area`.
- Attachments/file rendering не найдено.
- Actions:
  - У table и chart есть кнопки из `widgetActions` (`board`, `schedule`).
  - `board`: открывает `SendToBoardDialog`.
  - `schedule`: открывает `CreateSubscriptionDialog`.

## 8.3 Scroll / autoscroll / virtualization
- Автоскролл вниз выполняется после получения новых/обновлённых данных (через `scrollToBottom`).
- Виртуализация списка сообщений не найдена.
- Кнопка “jump to bottom” не найдена.

## 8.4 Empty/loading states
- Typing/loading индикатор показывается, когда `message.status === Answering` (spinner).
- Отдельный пустой state для всего чата (когда сообщений нет) не найден.

# 9. Error handling (as-is)
- Cross-app HTTP error handling: `errorInterceptor` + `NotificationService`.
- Chat realtime error handling:
  - `MessageRes.errorMessage` -> toast error.
  - `MessagePartType.Error` -> toast error.
- В `scrollToBottom` есть `try/catch` с подавлением ошибки (без UI-реакции).
- Глобальный `GlobalErrorHandler` показывает user-friendly toast для не-HTTP исключений.

# 10. Extension points (facts only)
1. Новые типы message parts добавляются в `MessagePartType` и `MessagePartRes` (`src/api/chat/models/*`).
2. Рендер нового типа подключается в `chat.component.html` в `@switch (item.type)`.
3. DTO->UI парсинг `payloadJson` сейчас централизован в:
   - `api/chat/chat.service.ts` (HTTP messages)
   - `chat.component.ts` (realtime events)
4. Серверные realtime events обрабатываются в `SignalrService.subscribeToEvents()` и далее в `ChatComponent`.
5. Action-кнопки под сообщениями подключаются через `widgetActions` в `ChatComponent` и `onActionClick` в `chat-table/chat-chart`.
6. Точки врезки нового поведения чата без смены архитектуры: `ChatComponent`, `SignalrService`, `src/api/chat/chat.service.ts`, `MessagePart` модели, `chat-table/chat-chart` компоненты.

# 11. Open questions / Not found
1. Не найдена реализация пагинации истории чата на UI-триггерах (несмотря на наличие `PaginationParams` и ветки `page>1` в `getMessages`).
2. Не найдена явная очистка `newMessage` после отправки.
3. Не найдена логика `LeaveChatGroup`/disconnect при уничтожении `ChatComponent`.
4. Не найдено использование `stepCompleted` и `tablePreview` в `ChatComponent`.
5. Не найден отдельный renderer для markdown/sql/code/attachments.
6. Не найдены контракты “plan/steps timeline” как отдельная UI-сущность (кроме `stepId` в part payload).
7. `src/app/features/chat/services/chat.service.ts` содержит альтернативный локальный state chat (мок), но интеграция с текущим route chat не найдена.
