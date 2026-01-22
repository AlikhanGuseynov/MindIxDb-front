import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '@shared/service/app-config.service';
import { StartIntegrationConnectResDto } from '@api/integrations/models/start-integration-connect.res.dto';
import { IntegrationConnectionResDto } from '@api/integrations/models/integration-connection.res.dto';
import { UpdateIntegrationConnectionReqDto } from '@api/integrations/models/update-integration-connection.req.dto';
import { UserIntegrationResDto } from '@api/integrations/models/user-integration.res.dto';

@Injectable({
  providedIn: 'root'
})
export class IntegrationsApiService {
  constructor(
    private http: HttpClient,
    private appConfig: AppConfigService
  ) {}

  startTelegramConnect(projectId: string): Observable<StartIntegrationConnectResDto> {
    return this.http.post<StartIntegrationConnectResDto>(
      `${this.baseUrl(projectId)}/telegram/connect`,
      null
    );
  }

  listConnections(projectId: string): Observable<IntegrationConnectionResDto[]> {
    return this.http.get<IntegrationConnectionResDto[]>(`${this.baseUrl(projectId)}`);
  }

  testConnection(projectId: string, connectionId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl(projectId)}/${connectionId}/test`, null);
  }

  updateConnection(
    projectId: string,
    connectionId: string,
    payload: UpdateIntegrationConnectionReqDto
  ): Observable<IntegrationConnectionResDto> {
    return this.http.patch<IntegrationConnectionResDto>(
      `${this.baseUrl(projectId)}/${connectionId}`,
      payload
    );
  }

  disconnectConnection(projectId: string, connectionId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl(projectId)}/${connectionId}`);
  }

  listUserIntegrations(): Observable<UserIntegrationResDto[]> {
    return this.http.get<UserIntegrationResDto[]>(`${this.appConfig.baseUrl}/api/integrations`);
  }

  private baseUrl(projectId: string): string {
    return `${this.appConfig.baseUrl}/api/projects/${projectId}/integrations`;
  }
}
