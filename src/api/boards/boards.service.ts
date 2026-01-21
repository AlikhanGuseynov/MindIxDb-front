import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable} from 'rxjs';
import {BoardRes} from './models/board.res';
import {CreateBoardReq} from './models/create-board.req';
import {UpdateBoardReq} from './models/update-board.req';
import {BoardDetailRes} from './models/board-detail.res';

@Injectable({
  providedIn: 'root'
})
export class BoardsService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  list(projectId: string): Observable<BoardRes[]> {
    return this._http.get<BoardRes[]>(
      `${this.getBaseUrl(projectId)}`
    );
  }

  getById(projectId: string, boardId: string): Observable<BoardDetailRes> {
    return this._http.get<BoardDetailRes>(
      `${this.getBaseUrl(projectId)}/${boardId}`
    );
  }

  create(projectId: string, body: CreateBoardReq): Observable<BoardRes> {
    return this._http.post<BoardRes>(
      `${this.getBaseUrl(projectId)}`,
      body
    );
  }

  update(projectId: string, boardId: string, body: UpdateBoardReq): Observable<BoardRes> {
    return this._http.put<BoardRes>(
      `${this.getBaseUrl(projectId)}/${boardId}`,
      body
    );
  }

  delete(projectId: string, boardId: string): Observable<void> {
    return this._http.delete<void>(
      `${this.getBaseUrl(projectId)}/${boardId}`
    );
  }

  regenerateToken(projectId: string, boardId: string): Observable<BoardRes> {
    return this._http.post<BoardRes>(
      `${this.getBaseUrl(projectId)}/${boardId}/regenerate-token`,
      {}
    );
  }

  private getBaseUrl(projectId: string): string {
    return `${this.appConfig.baseUrl}/api/projects/${projectId}/boards`;
  }
}
