import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable} from 'rxjs';
import {CreateDatabaseReq} from '@api/data-base/models/create-database.req';
import {DatabaseRes} from '@api/data-base/models/database.res';
import {TableSchema} from '@api/data-base/models/table-schema';
import {DatabaseListItemRes} from '@api/data-base/models/database-list-item.res';

@Injectable({
  providedIn: 'root'
})
export class DataBaseService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  getAll(projectId: string): Observable<DatabaseListItemRes[]> {
    return this._http.get<DatabaseListItemRes[]>(this.getBaseUrl(projectId));
  }

  getById(projectId: string, databaseId: string): Observable<DatabaseRes> {
    return this._http.get<DatabaseRes>(`${this.getBaseUrl(projectId)}/${databaseId}`);
  }

  add(projectId: string, body: CreateDatabaseReq): Observable<string> {
    return this._http.post<string>(this.getBaseUrl(projectId), body);
  }

  update(projectId: string, databaseId: string, body: CreateDatabaseReq): Observable<void> {
    return this._http.put<void>(`${this.getBaseUrl(projectId)}/${databaseId}`, body);
  }

  delete(projectId: string, databaseId: string): Observable<void> {
    return this._http.delete<void>(`${this.getBaseUrl(projectId)}/${databaseId}`);
  }

  testConnection(body: CreateDatabaseReq): Observable<{success: boolean}> {
    return this._http.post<{ success: boolean }>(
      `${this.appConfig.baseUrl}/api/projects/databases/test-connection`,
      body
    );
  }

  getSchema(projectId: string, databaseId: string): Observable<TableSchema[]> {
    return this._http.get<TableSchema[]>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema`
    );
  }

  private getBaseUrl(projectId: string): string {
    return `${this.appConfig.baseUrl}/api/projects/${projectId}/databases`;
  }
}
