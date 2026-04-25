import {getErrorCodeName} from '@shared/enums/error-code.enum';
import {ERROR_CODE_MESSAGES} from '@shared/enums/error-code-messages';

export const AUTH_ERROR_MAP = ERROR_CODE_MESSAGES;

export const extractAuthErrorCodes = (error: unknown): string[] => {
  if (!error) {
    return [];
  }

  const errorPayload = (error as { error?: unknown }).error ?? error;

  if (Array.isArray(errorPayload)) {
    return errorPayload
      .map((item) => {
        if (!item || typeof item !== 'object') {
          return null;
        }

        const record = item as { errorCode?: unknown; error?: unknown };
        return typeof record.error === 'string'
          ? record.error
          : getErrorCodeName(record.errorCode);
      })
      .filter((code): code is string => !!code);
  }

  if (errorPayload && typeof errorPayload === 'object') {
    const record = errorPayload as { errorCode?: unknown; error?: unknown };
    const code = typeof record.error === 'string'
      ? record.error
      : getErrorCodeName(record.errorCode);

    return code ? [code] : [];
  }

  return [];
};

export const getAuthErrorMessage = (errorCodes: string[]): string | null => {
  for (const code of errorCodes) {
    const codeName = getErrorCodeName(code);
    const message = codeName ? AUTH_ERROR_MAP[codeName] : null;

    if (message) {
      return message;
    }
  }

  return null;
};
