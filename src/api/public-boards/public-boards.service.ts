import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable} from 'rxjs';
import {BoardDetailsRes} from './models/board-details.res';

@Injectable({
  providedIn: 'root'
})
export class PublicBoardsService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  getByToken(token: string): Observable<BoardDetailsRes> {
    return this._http.get<BoardDetailsRes>(
      `${this.appConfig.baseUrl}/api/public/boards/${token}`
    );
  }
}
