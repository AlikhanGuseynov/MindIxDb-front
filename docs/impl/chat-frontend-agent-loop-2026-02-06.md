# Summary
Реализованы локальные изменения frontend chat для agent-loop поведения в текущем контракте: send-flow с очисткой input, контроль подписок/reconnect/disconnect, UI-пагинация истории, базовый step timeline, единый helper перехода в чат, а также WAITING_FOR_USER UX с fallback при отсутствии resume-контракта.

# Found/Not found (resume, step events)
## FOUND
- SignalR события/подписки в коде:
  - `newMessage`, `updateMessage`, `messagePartAdded`, `stepCompleted`, `tablePreview`.
  - Добавлены подписки на уже ожидаемые имена `stepStarted`, `updateStatus` в `SignalrService`.
  - Файл: `src/app/shared/services/signalr.service.ts`.
- SignalR методы:
  - `JoinChatGroup`, `SendMessage`, `LeaveChatGroup` (метод leave реализован и вызывается при destroy).
  - Файл: `src/app/shared/services/signalr.service.ts`.

## NOT FOUND
- HTTP endpoint resume (например `ResumeMessage`) в `src/api/**`: not found.
- SignalR method resume (например `ResumeMessage/Resume`) в `signalr.service.ts`: not found.
- Итог: resume-сценарий на фронте отмечен как `requires backend` и не отправляется в несуществующий endpoint.

# Changes (file-by-file)
1. `src/app/features/chat/chat/chat.component.ts`
- Переведены realtime подписки в единый bind c `takeUntil(this.destroy$)` без повторного дубляжа.
- Добавлен controlled send-flow:
  - `sending` guard (анти-дабл-send);
  - очистка `newMessage` после успешного `sendMessage`.
- Добавлен WAITING_FOR_USER state:
  - `waitingForUser: { botMessageId, relatedStepId?, questionText }`;
  - детектор по `Answering + last Text part с '?'`.
- Добавлена пагинация истории:
  - `loadOlderMessages()`;
  - `page++`;
  - prepend старых сообщений в начало;
  - восстановление scroll-position после prepend.
- Добавлен базовый timeline state:
  - `stepsByBotMessageId: Record<string, StepVm[]>`;
  - обработка `stepStarted/stepCompleted/updateStatus`.
- В `ngOnDestroy` добавлены `leaveChatGroup(chatId)` и `disconnect()`.

2. `src/app/features/chat/chat/chat.component.html`
- Добавлена кнопка `Показать предыдущие` вверху списка.
- Добавлен баннер WAITING_FOR_USER (`Нужно уточнение`) и вывод вопроса.
- Добавлен рендер компактного step timeline под сообщением.
- Placeholder input переключается на `Ответьте на уточнение…` при active waiting.
- Кнопка send учитывает `sending()`.

3. `src/app/features/chat/chat/chat.component.scss`
- Добавлены стили для:
  - `load-older` кнопки;
  - `waiting-banner`;
  - `step-timeline` и step статусов (`running/done/error`).

4. `src/app/shared/services/signalr.service.ts`
- Старт/стоп соединения сделан Promise-based.
- Добавлены event streams для `stepStarted`, `updateStatus`.
- Реализованы методы:
  - `leaveChatGroup(chatId)`;
  - `disconnect()` с stop connection;
  - защита от повторного подключения к тому же chatId.
- `sendMessage()` возвращает Promise и не скрывает ошибку успешным resolve.

5. `src/app/shared/services/chat-route.service.ts` (новый)
- Единый helper `goToChat(chatId)` -> `/chat/:chatId`.

6. `src/app/components/layout/sidebar/sidebar.component.ts`
- Переход из recent chats переведён на `ChatRouteService.goToChat(chat.id)`.
- Убран нестандартизованный переход на `/organization/:orgId/project/:projectId/chat/:id`.

# State machine (как реализовано на фронте)
- `BOT_ANSWERING`: определяется по `message.status === Answering`, отображается spinner.
- `EXECUTING_STEP`: отражается в timeline как `running` по событиям `stepStarted`/`updateStatus`.
- `WAITING_FOR_USER (ASK_USER)`: при `Answering` + последний text-part с вопросом (`?`) ставится `waitingForUser` и меняется UX input.
- `COMPLETED/ERROR`:
  - по `updateMessage` и/или `stepCompleted` timeline переводится в `done/error`;
  - ошибки отображаются через `NotificationService`.
- `RESUME`: контракт не найден; при active waiting отправка блокируется и показывается сообщение `requires backend`.

# Test checklist (done/not done)
1) Open chat → history load → scroll bottom. **DONE (код реализован)**
2) Send message → input cleared → ждать bot Answering. **DONE (код реализован)**
3) Receive parts Table/Chart/Text → render OK. **DONE (существующий рендер сохранён)**
4) ASK_USER → UI waiting → resume отправился → bot завершился. **NOT DONE (resume contract not found, requires backend)**
5) Reconnect → нет дублей parts/messages. **DONE (подписки единоразово + takeUntil + disconnect/leave)**
6) Load older → prepend без скачка вниз. **DONE (scrollHeight compensation реализован)**
7) Switch chats → корректный route и переподписка. **DONE (sidebar route унифицирован; при destroy есть leave/disconnect)**

Проверка сборки в окружении:
- `npm run -s build` → **NOT DONE** (локально отсутствует `ng`: `sh: 1: ng: not found`).

# Open gaps (если нужен backend)
1. Resume endpoint/method отсутствует в фронтовых контрактах (`src/api/**`, `signalr.service.ts`), поэтому полноценно реализовать отправку уточняющего ответа в текущем контракте невозможно.
2. Структура payload для `stepStarted/updateStatus` backend-специфично не зафиксирована в отдельных DTO; использовано безопасное извлечение из `MessageRes`/`parts` без предположений о новых полях.
