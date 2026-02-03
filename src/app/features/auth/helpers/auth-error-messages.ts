import {ErrorCode} from '@shared/enums/error-code.enum';
import {ErrorRes} from '@shared/models/error.res';

const authErrorMessages: Record<string, string> = {
  [ErrorCode.InvalidCredentials]: 'Неверный email или пароль.',
  [ErrorCode.UserAlreadyExists]: 'Пользователь уже существует.',
  [ErrorCode.UserNotFound]: 'Пользователь не найден.',
  [ErrorCode.PasswordResetCodeInvalid]: 'Неверный код. Проверьте и попробуйте снова.',
  [ErrorCode.PasswordResetCodeExpired]: 'Срок действия кода истёк. Запросите новый код.',
  [ErrorCode.PasswordResetCodeUsed]: 'Код уже использован. Запросите новый код.',
  [ErrorCode.PasswordResetAttemptsExceeded]: 'Превышено количество попыток. Запросите новый код позже.',
  [ErrorCode.PasswordTooWeak]: 'Пароль слишком слабый. Используйте минимум 8 символов.',
  [ErrorCode.PasswordSameAsOld]: 'Новый пароль совпадает со старым.'
};

export const getAuthErrorMessage = (error: ErrorRes): string | null => {
  if (!error) {
    return null;
  }

  const codeKey = String(error.errorCode);
  if (authErrorMessages[codeKey]) {
    return authErrorMessages[codeKey];
  }

  const enumKey = ErrorCode[error.errorCode as ErrorCode];
  if (enumKey && authErrorMessages[enumKey]) {
    return authErrorMessages[enumKey];
  }

  if (typeof error.error === 'string' && authErrorMessages[error.error]) {
    return authErrorMessages[error.error];
  }

  return error.message ?? null;
};
