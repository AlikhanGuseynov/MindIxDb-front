import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {TokenService} from '@shared/service/token.service';
import {Observable, tap, throwError} from 'rxjs';
import {LoginReq} from '@api/auth/models/login.req';
import {RegisterReq} from '@api/auth/models/register.req';
import {ForgotPasswordReq} from '@api/auth/models/forgot-password.req';
import {RefreshTokenReq} from '@api/auth/models/refresh-token.req';
import {UpdatePasswordReq} from '@api/auth/models/update-password.req';
import {Router} from '@angular/router';
import {AuthRes} from '@api/auth/models/auth.res';
import {RegistrationPendingRes} from '@api/auth/models/registration-pending.res';
import {ConfirmEmailReq} from '@api/auth/models/confirm-email.req';
import {ResendConfirmEmailReq} from '@api/auth/models/resend-confirm-email.req';
import {VerifyResetCodeReq} from '@api/auth/models/verify-reset-code.req';
import {ResetPasswordByCodeReq} from '@api/auth/models/reset-password-by-code.req';


@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService,
    private tokenService: TokenService,
    private router: Router
  ) {}

  private get baseUrl(): string {
    return `${this.appConfig.baseUrl}/api/auth`;
  }

  login(body: LoginReq): Observable<AuthRes> {
    return this._http.post<AuthRes>(`${this.baseUrl}/login`, body).pipe(
      tap(response => {
        this.storeTokens(response);
      })
    );
  }

  register(body: RegisterReq): Observable<RegistrationPendingRes> {
    return this._http.post<RegistrationPendingRes>(`${this.baseUrl}/register`, body);
  }

  confirmEmail(body: ConfirmEmailReq): Observable<AuthRes> {
    return this._http.post<AuthRes>(`${this.baseUrl}/confirm-email`, body).pipe(
      tap(response => {
        this.storeTokens(response);
      })
    );
  }

  resendConfirmEmail(body: ResendConfirmEmailReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/resend-confirm-email`, body);
  }

  verifyResetCode(body: VerifyResetCodeReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/verify-reset-code`, body);
  }

  forgotPassword(body: ForgotPasswordReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/forgot-password`, body);
  }

  resetPasswordByCode(body: ResetPasswordByCodeReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/reset-password-by-code`, body);
  }

  resetPassword(body: UpdatePasswordReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/reset-password`, body);
  }

  refreshToken(body?: RefreshTokenReq): Observable<AuthRes> {
    const requestBody = body ?? {refreshToken: this.getRefreshToken() ?? ''};

    if (!requestBody.refreshToken) {
      return throwError(() => new Error('Missing refresh token'));
    }

    return this._http.post<AuthRes>(`${this.baseUrl}/refresh-token`, requestBody).pipe(
      tap(response => {
        this.storeTokens(response);
      })
    );
  }

  setToken(token: string): void {
    this.tokenService.setToken(token);
  }

  setRefreshToken(token: string): void {
    this.tokenService.setRefreshToken(token);
  }

  getToken(): string | null {
    return this.tokenService.getToken();
  }

  getRefreshToken(): string | null {
    return this.tokenService.getRefreshToken();
  }

  logout(): void {
    this.tokenService.clearTokens();
    this.router.navigate(['/auth/login']);
  }

  isAuthenticated(): boolean {
    return this.tokenService.isAuthenticated();
  }

  private storeTokens(response: AuthRes | string | null | undefined): void {
    if (!response) {
      return;
    }

    if (typeof response === 'string') {
      this.setToken(response);
      return;
    }

    this.setToken(response.token);

    if (response.refreshToken) {
      this.setRefreshToken(response.refreshToken);
    }
  }
}
