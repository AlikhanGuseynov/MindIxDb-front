export const AUTH_ERROR_MAP: Record<string, string> = {
  UserAlreadyExists: 'Пользователь с таким email уже существует',
  EmailNotConfirmed: 'Email не подтверждён. Введите код из письма',
  EmailConfirmationRateLimited: 'Слишком часто. Попробуйте позже',
  EmailConfirmationCodeInvalid: 'Неверный код',
  EmailConfirmationCodeExpired: 'Код истёк. Запросите новый',
  EmailConfirmationCodeUsed: 'Код уже использован. Запросите новый',
  EmailConfirmationAttemptsExceeded: 'Слишком много попыток. Запросите новый код',
  EmailAlreadyConfirmed: 'Email уже подтверждён',
  LoginRateLimited: 'Слишком много попыток входа. Попробуйте позже',
  PasswordResetCodeInvalid: 'Неверный код',
  PasswordResetCodeExpired: 'Код истёк. Запросите новый',
  PasswordResetCodeUsed: 'Код уже использован. Запросите новый',
  PasswordResetAttemptsExceeded: 'Слишком много попыток. Запросите новый код',
  PasswordTooWeak: 'Пароль слишком слабый',
  PasswordSameAsOld: 'Новый пароль совпадает со старым',
  InvalidCredentials: 'Неверный email или пароль'
};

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
        const record = item as { errorCode?: string; error?: string };
        return record.errorCode ?? record.error ?? null;
      })
      .filter((code): code is string => !!code);
  }

  if (errorPayload && typeof errorPayload === 'object') {
    const record = errorPayload as { errorCode?: string; error?: string };
    const code = record.errorCode ?? record.error;
    return code ? [code] : [];
  }

  return [];
};

export const getAuthErrorMessage = (errorCodes: string[]): string | null => {
  for (const code of errorCodes) {
    if (AUTH_ERROR_MAP[code]) {
      return AUTH_ERROR_MAP[code];
    }
  }

  return null;
};
