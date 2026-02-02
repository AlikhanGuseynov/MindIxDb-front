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
import {UpdateWidgetTitleReq} from './models/update-widget-title.req';

@Injectable({
  providedIn: 'root'
})
export class BoardWidgetsService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  getUnplacedWidgets(orgId: string, boardId: string): Observable<BoardWidgetRes[]> {
    return this._http.get<BoardWidgetRes[]>(
      `${this.getBaseUrl(orgId, boardId)}/unplaced`
    );
  }

  createTextWidget(orgId: string, boardId: string, body: CreateTextWidgetReq): Observable<BoardWidgetRes> {
    return this._http.post<BoardWidgetRes>(
      `${this.getBaseUrl(orgId, boardId)}/text`,
      body
    );
  }

  createWidgetFromMessage(orgId: string, boardId: string, body: SendFromMessageReq): Observable<BoardWidgetRes> {
    return this._http.post<BoardWidgetRes>(
      `${this.getBaseUrl(orgId, boardId)}/from-message`,
      body
    );
  }

  placeWidget(orgId: string, boardId: string, widgetId: string, body: PlaceWidgetReq): Observable<BoardWidgetRes> {
    return this._http.post<BoardWidgetRes>(
      `${this.getBaseUrl(orgId, boardId)}/${widgetId}/place`,
      body
    );
  }

  updateLayout(orgId: string, boardId: string, body: UpdateLayoutBatchReq): Observable<void> {
    return this._http.put<void>(
      `${this.getBaseUrl(orgId, boardId)}/layout`,
      body
    );
  }

  updateTextWidget(orgId: string, boardId: string, widgetId: string, body: UpdateTextWidgetReq): Observable<BoardWidgetRes> {
    return this._http.put<BoardWidgetRes>(
      `${this.getBaseUrl(orgId, boardId)}/${widgetId}/text`,
      body
    );
  }

  updateWidgetTitle(orgId: string, boardId: string, widgetId: string, body: UpdateWidgetTitleReq): Observable<BoardWidgetRes> {
    return this._http.put<BoardWidgetRes>(
      `${this.getBaseUrl(orgId, boardId)}/${widgetId}/title`,
      body
    );
  }

  delete(orgId: string, boardId: string, widgetId: string): Observable<void> {
    return this._http.delete<void>(
      `${this.getBaseUrl(orgId, boardId)}/${widgetId}`
    );
  }

  private getBaseUrl(orgId: string, boardId: string): string {
    return `${this.appConfig.baseUrl}/api/organizations/${orgId}/boards/${boardId}/widgets`;
  }
}
