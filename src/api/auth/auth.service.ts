import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {TokenService} from '@shared/service/token.service';
import {Observable, tap, throwError} from 'rxjs';
import {LoginReqDto} from '@api/auth/models/login.req';
import {LoginResDto} from '@api/auth/models/login.res';
import {RegisterReqDto} from '@api/auth/models/register.req';
import {ForgotPasswordReqDto} from '@api/auth/models/forgot-password.req';
import {RefreshTokenReqDto} from '@api/auth/models/refresh-token.req';
import {UpdatePasswordReqDto} from '@api/auth/models/update-password.req';
import {VerifyResetCodeReqDto} from '@api/auth/models/verify-reset-code.req';
import {ResetPasswordByCodeReqDto} from '@api/auth/models/reset-password-by-code.req';
import {Router} from '@angular/router';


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

  login(body: LoginReqDto): Observable<LoginResDto> {
    return this._http.post<LoginResDto>(`${this.baseUrl}/login`, body).pipe(
      tap(response => {
        this.storeTokens(response);
      })
    );
  }

  register(body: RegisterReqDto): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/register`, body);
  }

  forgotPassword(body: ForgotPasswordReqDto): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/forgot-password`, body);
  }

  verifyResetCode(body: VerifyResetCodeReqDto): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/verify-reset-code`, body, {
      headers: {
        'x-skip-error-toast': 'true'
      }
    });
  }

  resetPasswordByCode(body: ResetPasswordByCodeReqDto): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/reset-password-by-code`, body, {
      headers: {
        'x-skip-error-toast': 'true'
      }
    });
  }

  changePassword(body: UpdatePasswordReqDto): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/reset-password`, body, {
      headers: {
        'x-skip-error-toast': 'true'
      }
    });
  }

  resetPassword(body: UpdatePasswordReqDto): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/reset-password`, body);
  }

  refreshToken(body?: RefreshTokenReqDto): Observable<LoginResDto> {
    const requestBody = body ?? {refreshToken: this.getRefreshToken() ?? ''};

    if (!requestBody.refreshToken) {
      return throwError(() => new Error('Missing refresh token'));
    }

    return this._http.post<LoginResDto>(`${this.baseUrl}/refresh-token`, requestBody).pipe(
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

  private storeTokens(response: LoginResDto | string | null | undefined): void {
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
