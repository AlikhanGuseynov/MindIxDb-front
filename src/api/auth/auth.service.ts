import {Injectable} from '@angular/core';
import {LoginRes} from '@api/auth/models/login.res';
import {Observable} from 'rxjs';
import {LoginReq} from '@api/auth/models/login.req';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(
    private _http: HttpClient,
    private appConfigService: AppConfigService
  ) {
  }

  private get url(): string {
    return this.appConfigService.baseUrl + '/api/auth';
  }

  login(body: LoginReq): Observable<LoginRes> {
    return this._http.post<LoginRes>(this.url + '/login', body)
  }

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken() {
    return localStorage.getItem('token');
  }


}
