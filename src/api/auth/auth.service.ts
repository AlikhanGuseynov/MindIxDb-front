import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {TokenService} from '@shared/service/token.service';
import {Observable, tap} from 'rxjs';
import {LoginReq} from '@api/auth/models/login.req';
import {LoginRes} from '@api/auth/models/login.res';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService,
    private tokenService: TokenService
  ) {}

  private get baseUrl(): string {
    return `${this.appConfig.baseUrl}/api/auth`;
  }

  login(body: LoginReq): Observable<LoginRes> {
    return this._http.post<LoginRes>(`${this.baseUrl}/login`, body).pipe(
      tap(response => {
        if (response.token) {
          this.setToken(response.token);
        }
      })
    );
  }

  setToken(token: string): void {
    this.tokenService.setToken(token);
  }

  getToken(): string | null {
    return this.tokenService.getToken();
  }

  logout(): void {
    this.tokenService.clearTokens();
  }

  isAuthenticated(): boolean {
    return this.tokenService.isAuthenticated();
  }
}
