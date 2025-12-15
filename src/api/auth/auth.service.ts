import { Injectable } from '@angular/core';
import { LoginRes } from '@api/auth/models/login.res';
import { Observable, tap } from 'rxjs';
import { LoginReq } from '@api/auth/models/login.req';
import { HttpClient } from '@angular/common/http';
import { AppConfigService } from '@shared/service/app-config.service';
import { TokenService } from '@shared/service/token.service';
import { API_ENDPOINTS } from '../../app/core/constants/api.constants';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private _http: HttpClient,
    private appConfigService: AppConfigService,
    private tokenService: TokenService
  ) {
  }

  private get baseUrl(): string {
    return this.appConfigService.baseUrl;
  }

  login(body: LoginReq): Observable<LoginRes> {
    return this._http.post<LoginRes>(this.baseUrl + API_ENDPOINTS.AUTH.LOGIN, body).pipe(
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
