export interface UpdatePasswordReq {
  email: string | null;
  oldPassword: string | null;
  newPassword: string | null;
}
