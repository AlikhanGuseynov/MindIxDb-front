export interface UpdatePasswordReqDto {
  email: string | null;
  oldPassword: string | null;
  newPassword: string | null;
}
