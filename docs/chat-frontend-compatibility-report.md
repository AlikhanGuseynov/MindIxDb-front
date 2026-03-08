# Chat Frontend Compatibility Report

## 1. Overall verdict
- FRONTEND CHANGES RECOMMENDED

Rationale: the current frontend is mostly compatible with a ChatAgent backend that preserves `newMessage`, `updateMessage`, and `messagePartAdded` payload contracts. However, the frontend has strict parsing and message-id assumptions that can break UI correctness if payload nuances differ (e.g., `payloadJson` already object, part event keyed by `messageId` only, missing `question/answer/query/explanation` on system-origin messages).

## 2. Chat flow overview
- **Current frontend chat flow**
  - Chat view loads route `chatId`, fetches chat metadata (`projectId`, `organizationId`), starts SignalR connection, subscribes to connection-state, and then subscribes to 3 event streams (`newMessage`, `updateMessage`, `messagePartAdded`).
  - It also performs initial paged HTTP history fetch via `GET /api/chat/{chatId}/messages` and reverses returned order before rendering.
- **Initial load path**
  - `ChatComponent` constructor calls `getChatById`, `startConnection`, `checkConnection`, `getMessages`.
  - HTTP message history maps each `message.parts[*].payloadJson` through `JSON.parse(...)` before state storage.
- **Real-time update path**
  - `newMessage`: appends message into `messages.items`, increments `total`, parses each part payload.
  - `updateMessage`: replaces matching message by `id`, parses each part payload, and displays `errorMessage` toast when present.
  - `messagePartAdded`: finds message by **`ms.id === res.id`** and pushes parsed part into `ms.parts`.

## 3. SignalR / socket events used by frontend
- **`newMessage`**
  - Files: `src/app/shared/services/signalr.service.ts`, `src/app/features/chat/chat/chat.component.ts`
  - Purpose: append a new chat message row in UI.
  - Required payload fields: `id`, `status`, `createdAt`, and at least one of `question|answer|query|explanation` (or UI wrapper is hidden), plus optional `parts[]` with parseable `payloadJson`.
  - Compatibility risk: **MINOR GAP** (UI hides wrapper when all top-level text fields are absent).
- **`updateMessage`**
  - Files: `src/app/shared/services/signalr.service.ts`, `src/app/features/chat/chat/chat.component.ts`
  - Purpose: update existing message state (status/content), surface `errorMessage`, refresh parts.
  - Required payload fields: `id` (for replacement), `status`; optional `errorMessage`, `parts[]` parseable as JSON.
  - Compatibility risk: **MINOR GAP** (strict `JSON.parse`, replacement semantics assume full message object, not partial patch).
- **`messagePartAdded`**
  - Files: `src/app/shared/services/signalr.service.ts`, `src/app/features/chat/chat/chat.component.ts`
  - Purpose: incrementally append a message part.
  - Required payload fields: `id` (currently treated as parent message id), `type`, `payloadJson` parseable JSON.
  - Compatibility risk: **BLOCKER if backend sends canonical part id in `id` and parent id only in `messageId`**; otherwise **NO CHANGE NEEDED**.
- **`stepCompleted`**
  - Files: `src/app/shared/services/signalr.service.ts`
  - Purpose: event stream exists but no chat UI subscriber.
  - Required payload fields: unverified (not consumed).
  - Compatibility risk: **NO CHANGE NEEDED** for current UI behavior.
- **`tablePreview`**
  - Files: `src/app/shared/services/signalr.service.ts`
  - Purpose: event stream exists but no chat UI subscriber.
  - Required payload fields: unverified (not consumed).
  - Compatibility risk: **NO CHANGE NEEDED** for current UI behavior.
- **Not consumed by frontend**
  - `updateStatus`, `stepStarted` are not registered in SignalR service/chat component.
  - Compatibility risk: **NO CHANGE NEEDED** unless backend now relies on those instead of `updateMessage` for status progression.

## 4. Payload model expectations
- **Message model (`MessageRes`)**
  - Required in TypeScript type: `id`, `senderId`, `question`, `createdAt`, `errorMessage`, `status`, `chatId`.
  - Optional: `answer`, `aiAnswer`, `query`, `explanation`, `parts`.
  - Runtime assumptions:
    - message row is rendered only when one of `question|answer|query|explanation` is truthy.
    - typing indicator depends on `status === Answering`.
    - update flow expects entire message replacement object.
  - Compatibility risk: **MAJOR GAP** if ChatAgent emits valid messages without those legacy top-level text fields.
- **Message part model (`MessagePartRes`)**
  - Required base fields: `id`, `messageId`, `order`, `createdAt`, `stepId`, `type`, `payloadJson`.
  - Part variants expected: `Text`, `Table`, `Chart`, `Error`.
  - Runtime assumptions:
    - `payloadJson` is a JSON string at ingress and always parseable.
    - unknown part type has no rendering branch and is silently ignored.
  - Compatibility risk: **MAJOR GAP** for non-string payload or new/renamed part types.
- **Message step model**
  - No `MessageStep` DTO consumed by chat UI.
  - Only `stepId` inside part payload/base is present; no step timeline rendering.
  - Compatibility risk: **NO CHANGE NEEDED** for missing step lifecycle data.
- **Table result model (`MessagePartResTablePayload`)**
  - Required for rendering: `title`, `columns[]`, `tableRef.preview[][]`; optional practical behavior with empty preview supported.
  - Compatibility risk: **MINOR GAP** if backend omits `columns`/`tableRef` shape.
- **Status/update model**
  - Uses message-level `status` enum values (`Pending`, `Answering`, `Success`, `Failed`) through `MessageRes`.
  - No dedicated status event model is consumed.
  - Compatibility risk: **MAJOR GAP** if backend changes enum strings or moves status to separate event only.

## 5. Rendering compatibility
- **Text messages**
  - Rendered from `MessagePartType.Text` as `item.payloadJson.text`.
  - Compatible if part payload keeps `{ text: string }`.
- **Error messages**
  - Error part triggers toast from `payloadJson` (before parse branch in part-added handler) and message-level `errorMessage` also toasts on `updateMessage`.
  - Potential mismatch if error part payload shape changes from expected simple string/object.
- **Table rendering**
  - `app-chat-table` expects `title`, `columns`, and `tableRef.preview`.
  - Handles empty previews with fallback row.
- **Step/status rendering**
  - Step history is not rendered.
  - Status UI is only spinner for `Answering`; no explicit failed/success badge UI in chat thread.
- **Chart rendering**
  - Chart part is fully supported and assumed via strict `spec` structure (`library`, `chartType`, `dataset`, `encoding`).
  - If ChatAgent emits non-chart workloads only, UI remains functional.
- **Loading/answering state**
  - Spinner depends solely on message status updates arriving as `MessageRes.status === Answering`.
  - If runtime no longer emits intermediate `Answering` states, user loses typing indicator but final content still can render.

## 6. Legacy-specific assumptions
- Message wrapper visibility depends on legacy top-level fields (`question|answer|query|explanation`) even when parts are present.
- Incremental part insertion maps by `res.id` as if part-event `id` were message id (legacy coupling risk).
- `payloadJson` is always JSON string and parseable; no guard for already-object payloads.
- `updateMessage` treated as full message replacement, not patch/partial update.
- UI assumes enum string names exactly match `MessageStatusEnum` values.
- `aiAnswer` exists in model, but currently unused/commented in template (legacy artifact, non-blocking).

## 7. Gaps and risks
- **Severity: BLOCKER**
  - Description: `messagePartAdded` handler appends part to message matched by `ms.id === res.id` instead of using `res.messageId`; if ChatAgent sends canonical part id in `id`, parts will never attach.
  - Affected files: `src/app/features/chat/chat/chat.component.ts`
  - Fix owner: **frontend** (robust correlation by `messageId`) or backend compatibility shim.
- **Severity: MAJOR GAP**
  - Description: strict `JSON.parse` at all ingest points can throw when backend sends already-deserialized JSON objects.
  - Affected files: `src/api/chat/chat.service.ts`, `src/app/features/chat/chat/chat.component.ts`
  - Fix owner: **frontend** (safe parse helper) preferred.
- **Severity: MAJOR GAP**
  - Description: message wrapper hidden when only parts exist and top-level text fields are empty.
  - Affected files: `src/app/features/chat/chat/chat.component.html`
  - Fix owner: **frontend** (render when parts exist) unless backend guarantees top-level text always present.
- **Severity: MAJOR GAP**
  - Description: status UX depends on `updateMessage` carrying compatible enum strings; no fallback for status-only events.
  - Affected files: `src/app/shared/services/signalr.service.ts`, `src/app/features/chat/chat/chat.component.ts`, `src/app/shared/enums/message-status.enum.ts`
  - Fix owner: **backend or frontend** (contract decision).
- **Severity: MINOR GAP**
  - Description: unused subscribed events (`stepCompleted`, `tablePreview`) indicate potential drift/noise but not functional failure.
  - Affected files: `src/app/shared/services/signalr.service.ts`
  - Fix owner: **frontend** cleanup (optional).
- **Severity: NO CHANGE NEEDED**
  - Description: no explicit dependency on `stepStarted`/`updateStatus`/MessageStep timeline rendering in current chat UI.
  - Affected files: N/A
  - Fix owner: none.

## 8. Final recommendation
- **Frontend must be changed now?**
  - Strictly for current intended compatibility contract: **not necessarily** if backend preserves legacy quirks exactly.
  - For robust ChatAgent compatibility in production: **yes, small targeted hardening is recommended immediately**.
- **What exactly should be changed (if done in next step)**
  - Correlate `messagePartAdded` by `messageId` (with backward-compatible fallback to legacy behavior).
  - Add safe payload parsing (accept string or object, fail-soft).
  - Render message container when `parts?.length > 0` even if legacy text fields are empty.
  - Optionally support status-only event path if backend emits `updateStatus`.
- **What can stay untouched**
  - Core `newMessage`/`updateMessage` flow, table rendering, chart rendering logic, and chat creation + initial load architecture can remain as-is.
