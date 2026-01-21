import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable} from 'rxjs';
import {BoardWidgetRes} from './models/board-widget.res';
import {CreateTextWidgetReq} from './models/create-text-widget.req';
import {SendFromMessageReq} from './models/send-from-message.req';
import {PlaceWidgetReq} from './models/place-widget.req';
import {UpdateLayoutBatchReq} from './models/update-layout-batch.req';
import {UpdateTextWidgetReq} from './models/update-text-widget.req';

@Injectable({
  providedIn: 'root'
})
export class BoardWidgetsService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  getUnplacedWidgets(projectId: string, boardId: string): Observable<BoardWidgetRes[]> {
    return this._http.get<BoardWidgetRes[]>(
      `${this.getBaseUrl(projectId, boardId)}/unplaced`
    );
  }

  createTextWidget(projectId: string, boardId: string, body: CreateTextWidgetReq): Observable<BoardWidgetRes> {
    return this._http.post<BoardWidgetRes>(
      `${this.getBaseUrl(projectId, boardId)}/text`,
      body
    );
  }

  createWidgetFromMessage(projectId: string, boardId: string, body: SendFromMessageReq): Observable<BoardWidgetRes> {
    return this._http.post<BoardWidgetRes>(
      `${this.getBaseUrl(projectId, boardId)}/from-message`,
      body
    );
  }

  placeWidget(projectId: string, boardId: string, widgetId: string, body: PlaceWidgetReq): Observable<BoardWidgetRes> {
    return this._http.post<BoardWidgetRes>(
      `${this.getBaseUrl(projectId, boardId)}/${widgetId}/place`,
      body
    );
  }

  updateLayout(projectId: string, boardId: string, body: UpdateLayoutBatchReq): Observable<void> {
    return this._http.put<void>(
      `${this.getBaseUrl(projectId, boardId)}/layout`,
      body
    );
  }

  updateTextWidget(projectId: string, boardId: string, widgetId: string, body: UpdateTextWidgetReq): Observable<BoardWidgetRes> {
    return this._http.put<BoardWidgetRes>(
      `${this.getBaseUrl(projectId, boardId)}/${widgetId}/text`,
      body
    );
  }

  delete(projectId: string, boardId: string, widgetId: string): Observable<void> {
    return this._http.delete<void>(
      `${this.getBaseUrl(projectId, boardId)}/${widgetId}`
    );
  }

  private getBaseUrl(projectId: string, boardId: string): string {
    return `${this.appConfig.baseUrl}/api/projects/${projectId}/boards/${boardId}/widgets`;
  }
}
