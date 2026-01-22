import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AppConfigService} from '@shared/service/app-config.service';
import {
  CreateSubscriptionFromMessageReqDto,
  CreateSubscriptionReqDto,
  PagedResult,
  SubscriptionResDto,
  SubscriptionRunResDto,
  SubscriptionSafeResDto,
  TelegramConnectionResDto,
  UpdateSubscriptionReqDto
} from './subscriptions.models';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionsApi {
  constructor(
    private http: HttpClient,
    private appConfig: AppConfigService
  ) {}

  private getProjectBaseUrl(projectId: string): string {
    return `${this.appConfig.baseUrl}/api/projects/${projectId}`;
  }

  list(projectId: string): Observable<SubscriptionResDto[]> {
    return this.http.get<SubscriptionResDto[]>(`${this.getProjectBaseUrl(projectId)}/subscriptions`);
  }

  getById(projectId: string, id: string): Observable<SubscriptionResDto> {
    return this.http.get<SubscriptionResDto>(`${this.getProjectBaseUrl(projectId)}/subscriptions/${id}`);
  }

  create(projectId: string, body: CreateSubscriptionReqDto): Observable<SubscriptionResDto> {
    return this.http.post<SubscriptionResDto>(`${this.getProjectBaseUrl(projectId)}/subscriptions`, body);
  }

  createFromMessage(projectId: string, body: CreateSubscriptionFromMessageReqDto): Observable<SubscriptionSafeResDto> {
    return this.http.post<SubscriptionSafeResDto>(`${this.getProjectBaseUrl(projectId)}/subscriptions/from-message`, body);
  }

  update(projectId: string, id: string, body: UpdateSubscriptionReqDto): Observable<SubscriptionResDto> {
    return this.http.put<SubscriptionResDto>(`${this.getProjectBaseUrl(projectId)}/subscriptions/${id}`, body);
  }

  delete(projectId: string, id: string): Observable<void> {
    return this.http.delete<void>(`${this.getProjectBaseUrl(projectId)}/subscriptions/${id}`);
  }

  enable(projectId: string, id: string): Observable<void> {
    return this.http.post<void>(`${this.getProjectBaseUrl(projectId)}/subscriptions/${id}/enable`, {});
  }

  disable(projectId: string, id: string): Observable<void> {
    return this.http.post<void>(`${this.getProjectBaseUrl(projectId)}/subscriptions/${id}/disable`, {});
  }

  runNow(projectId: string, id: string): Observable<SubscriptionRunResDto> {
    return this.http.post<SubscriptionRunResDto>(`${this.getProjectBaseUrl(projectId)}/subscriptions/${id}/run-now`, {});
  }

  test(projectId: string, id: string): Observable<SubscriptionRunResDto> {
    return this.http.post<SubscriptionRunResDto>(`${this.getProjectBaseUrl(projectId)}/subscriptions/${id}/test`, {});
  }

  listRuns(projectId: string, id: string, page: number, limit: number): Observable<PagedResult<SubscriptionRunResDto>> {
    const params = new HttpParams()
      .set('page', page)
      .set('limit', limit);
    return this.http.get<PagedResult<SubscriptionRunResDto>>(
      `${this.getProjectBaseUrl(projectId)}/subscriptions/${id}/runs`,
      {params}
    );
  }

  listTelegramConnections(projectId: string): Observable<TelegramConnectionResDto[]> {
    return this.http.get<TelegramConnectionResDto[]>(`${this.getProjectBaseUrl(projectId)}/telegram-connections`);
  }
}
