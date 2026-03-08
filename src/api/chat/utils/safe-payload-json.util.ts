export function safeParsePayloadJson<T = unknown>(value: T | string | null | undefined): T | string | null | undefined {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === 'object') {
    return value;
  }

  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return value;
    }
  }

  return value;
}
