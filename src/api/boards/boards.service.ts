import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {map, Observable} from 'rxjs';
import {BoardRes} from './models/board.res';
import {CreateBoardReq} from './models/create-board.req';
import {UpdateBoardReq} from './models/update-board.req';
import {BoardDetailRes} from './models/board-detail.res';
import {UpdateBoardPublicReq} from './models/update-board-public.req';

@Injectable({
  providedIn: 'root'
})
export class BoardsService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  list(orgId: string, query?: string): Observable<BoardRes[]> {
    let params = new HttpParams();
    if (query) {
      params = params.set('query', query);
    }
    return this._http.get<BoardRes[]>(
      `${this.getBaseUrl(orgId)}`,
      {params}
    );
  }

  getById(orgId: string, boardId: string): Observable<BoardDetailRes> {
    return this._http.get<BoardDetailRes>(
      `${this.getBaseUrl(orgId)}/${boardId}`
    ).pipe(
      map((res: BoardDetailRes) => {
        res.placedWidgets?.map(i => {
          i.dataJson = JSON.parse(i.dataJson as string);
          return i;
        })
        return res;
      })
    );
  }

  create(orgId: string, body: CreateBoardReq): Observable<BoardRes> {
    return this._http.post<BoardRes>(
      `${this.getBaseUrl(orgId)}`,
      body
    );
  }

  update(orgId: string, boardId: string, body: UpdateBoardReq): Observable<BoardRes> {
    return this._http.put<BoardRes>(
      `${this.getBaseUrl(orgId)}/${boardId}`,
      body
    );
  }

  delete(orgId: string, boardId: string): Observable<void> {
    return this._http.delete<void>(
      `${this.getBaseUrl(orgId)}/${boardId}`
    );
  }

  updatePublic(orgId: string, boardId: string, body: UpdateBoardPublicReq): Observable<BoardRes> {
    return this._http.put<BoardRes>(
      `${this.getBaseUrl(orgId)}/${boardId}/public`,
      body
    );
  }

  private getBaseUrl(orgId: string): string {
    return `${this.appConfig.baseUrl}/api/organizations/${orgId}/boards`;
  }
}
