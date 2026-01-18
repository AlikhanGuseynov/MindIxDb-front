import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {TokenService} from '@shared/service/token.service';
import {Observable, tap, throwError} from 'rxjs';
import {LoginReq} from '@api/auth/models/login.req';
import {LoginRes} from '@api/auth/models/login.res';
import {RegisterReq} from '@api/auth/models/register.req';
import {ForgotPasswordReq} from '@api/auth/models/forgot-password.req';
import {RefreshTokenReq} from '@api/auth/models/refresh-token.req';
import {UpdatePasswordReq} from '@api/auth/models/update-password.req';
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

  login(body: LoginReq): Observable<LoginRes> {
    return this._http.post<LoginRes>(`${this.baseUrl}/login`, body).pipe(
      tap(response => {
        this.storeTokens(response);
      })
    );
  }

  register(body: RegisterReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/register`, body);
  }

  forgotPassword(body: ForgotPasswordReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/forgot-password`, body);
  }

  resetPassword(body: UpdatePasswordReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/reset-password`, body);
  }

  refreshToken(body?: RefreshTokenReq): Observable<LoginRes> {
    const requestBody = body ?? {refreshToken: this.getRefreshToken() ?? ''};

    if (!requestBody.refreshToken) {
      return throwError(() => new Error('Missing refresh token'));
    }

    return this._http.post<LoginRes>(`${this.baseUrl}/refresh-token`, requestBody).pipe(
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

  private storeTokens(response: LoginRes | string | null | undefined): void {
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
