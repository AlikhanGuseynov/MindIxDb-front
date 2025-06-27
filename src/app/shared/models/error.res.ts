import {ErrorCode} from '@shared/enums/error-code.enum';

export interface ErrorRes {
  error: string;
  errorCode: ErrorCode;
  message: string;
}
