export interface LoginResDto {
  email?: string;
  name?: string;
  token: string;
  refreshToken: string | null;
}
