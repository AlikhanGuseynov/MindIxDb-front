export interface ResetPasswordByCodeReqDto {
  email: string;
  code: string;
  newPassword: string;
}
