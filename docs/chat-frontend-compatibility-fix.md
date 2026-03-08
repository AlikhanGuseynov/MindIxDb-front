# Chat Frontend Compatibility Fix

## What was changed

Implemented a minimal compatibility hardening patch for chat message ingestion/rendering:

1. **`messagePartAdded` parent correlation hardened**
   - Updated part-append logic to resolve parent message by `messageId` first.
   - Kept backward-compatible fallback to legacy behavior (`id` matching message id) when needed.

2. **Safe payload parsing introduced and reused**
   - Added reusable helper: `safeParsePayloadJson`.
   - Behavior:
     - returns `null`/`undefined` unchanged
     - returns objects/arrays unchanged
     - parses strings with `JSON.parse` when valid
     - returns original string when parsing fails
   - Replaced strict `JSON.parse` usage in chat payload ingestion paths:
     - initial message history load
     - `newMessage` handler
     - `updateMessage` handler
     - `messagePartAdded` handler

3. **Message wrapper render condition widened**
   - Message container now renders when legacy text fields exist **or** when `parts` are present.
   - Preserves current behavior for existing payloads while allowing parts-only messages to render.

## Why it was needed

The backend ChatAgent migration can preserve high-level contracts while still varying payload details:
- part event `id` may represent part id instead of message id
- `payloadJson` may be delivered as an object instead of serialized JSON string
- some valid messages may contain parts without legacy top-level text fields

Without these targeted guards, chat UI could silently skip parts, throw on parse, or hide valid messages.

## Files modified

- `src/api/chat/utils/safe-payload-json.util.ts` (new)
- `src/api/chat/chat.service.ts`
- `src/app/features/chat/chat/chat.component.ts`
- `src/app/features/chat/chat/chat.component.html`

## Backward compatibility preservation

- Legacy part correlation (`res.id` -> message id) is retained as fallback.
- Existing event names and SignalR flow are unchanged.
- Existing payloads that are JSON strings continue to work.
- Existing payloads with top-level question/answer fields render exactly as before.
- Table/chart part rendering behavior remains unchanged.
