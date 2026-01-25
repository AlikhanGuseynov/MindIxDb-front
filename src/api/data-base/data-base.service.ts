import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable} from 'rxjs';
import {CreateDatabaseReq} from '@api/data-base/models/create-database.req';
import {DatabaseRes} from '@api/data-base/models/database.res';
import {TableSchema} from '@api/data-base/models/table-schema';
import {UpdateDatabaseReq} from '@api/data-base/models/update-database.req';
import {AddSchemaChangeReq} from '@api/data-base/models/add-schema-change.req';
import {SchemaChangeRes} from '@api/data-base/models/schema-change.res';
import {SchemaStateRes} from '@api/data-base/models/schema-state.res';
import {PublishSchemaReq} from '@api/data-base/models/publish-schema.req';
import {SchemaPublishedVersionRes} from '@api/data-base/models/schema-published-version.res';
import {RestorePublishedReq} from '@api/data-base/models/restore-published.req';
import {RestoreDraftReq} from '@api/data-base/models/restore-draft.req';
import {SaveDraftToForkReq} from '@api/data-base/models/save-draft-to-fork.req';
import {SchemaForkRes} from '@api/data-base/models/schema-fork.res';
import {UpsertLayoutReq} from '@api/data-base/models/upsert-layout.req';
import {LayoutRes} from '@api/data-base/models/layout.res';
import {UpdateDraftTableReq} from '@api/data-base/models/update-draft-table.req';
import {UpdateDraftColumnReq} from '@api/data-base/models/update-draft-column.req';
import {AddColumnReferenceReq} from '@api/data-base/models/add-column-reference.req';
import {ChangeHistoryRes} from '@api/data-base/models/сhange-history.res';
import {DataBaseListItemRes} from '@api/data-base/models/data-base-list-item.res';

@Injectable({
  providedIn: 'root'
})
export class DataBaseService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  list(projectId: string): Observable<DataBaseListItemRes[]> {
    return this._http.get<DataBaseListItemRes[]>(this.getBaseUrl(projectId));
  }

  getById(projectId: string, databaseId: string): Observable<DatabaseRes> {
    return this._http.get<DatabaseRes>(`${this.getBaseUrl(projectId)}/${databaseId}`);
  }

  create(projectId: string, body: CreateDatabaseReq): Observable<string> {
    return this._http.post<string>(this.getBaseUrl(projectId), body);
  }

  add(projectId: string, body: CreateDatabaseReq): Observable<string> {
    return this.create(projectId, body);
  }

  update(projectId: string, databaseId: string, body: UpdateDatabaseReq): Observable<void> {
    return this._http.put<void>(`${this.getBaseUrl(projectId)}/${databaseId}`, body);
  }

  delete(projectId: string, databaseId: string): Observable<void> {
    return this._http.delete<void>(`${this.getBaseUrl(projectId)}/${databaseId}`);
  }

  testConnection(body: CreateDatabaseReq): Observable<void> {
    return this._http.post<void>(
      `${this.appConfig.baseUrl}/api/projects/databases/test-connection`,
      body
    );
  }

  getSchema(projectId: string, databaseId: string): Observable<TableSchema[]> {
    return this._http.get<TableSchema[]>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema`
    );
  }

  getDraftSchema(projectId: string, databaseId: string): Observable<TableSchema[]> {
    return this._http.get<TableSchema[]>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft`
    );
  }

  getSchemaState(projectId: string, databaseId: string, mode?: string): Observable<SchemaStateRes> {
    let params = new HttpParams();
    if (mode !== undefined) {
      params = params.set('mode', mode);
    }
    return this._http.get<SchemaStateRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/state`,
      {params}
    );
  }

  updateDraftTable(
    projectId: string,
    databaseId: string,
    tableId: number,
    body: UpdateDraftTableReq
  ): Observable<SchemaChangeRes> {
    return this._http.patch<SchemaChangeRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft/tables/${tableId}`,
      body
    );
  }

  updateDraftColumn(
    projectId: string,
    databaseId: string,
    tableId: number,
    columnId: number,
    body: UpdateDraftColumnReq
  ): Observable<SchemaChangeRes> {
    return this._http.patch<SchemaChangeRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft/tables/${tableId}/columns/${columnId}`,
      body
    );
  }

  addColumnReference(
    projectId: string,
    databaseId: string,
    tableId: number,
    columnId: number,
    body: AddColumnReferenceReq
  ): Observable<SchemaChangeRes> {
    return this._http.post<SchemaChangeRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft/tables/${tableId}/columns/${columnId}/reference`,
      body
    );
  }

  deleteColumnReference(
    projectId: string,
    databaseId: string,
    tableId: number,
    columnId: number
  ): Observable<SchemaChangeRes> {
    return this._http.delete<SchemaChangeRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft/tables/${tableId}/columns/${columnId}/reference`
    );
  }

  addSchemaChange(projectId: string, databaseId: string, body: AddSchemaChangeReq): Observable<SchemaChangeRes> {
    return this._http.post<SchemaChangeRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft/changes`,
      body
    );
  }

  restoreDraft(projectId: string, databaseId: string, body: RestoreDraftReq): Observable<void> {
    return this._http.post<void>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft/restore`,
      body
    );
  }

  publishSchema(projectId: string, databaseId: string, body: PublishSchemaReq): Observable<SchemaPublishedVersionRes> {
    return this._http.post<SchemaPublishedVersionRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/publish`,
      body
    );
  }

  listSchemaVersions(projectId: string, databaseId: string): Observable<SchemaPublishedVersionRes[]> {
    return this._http.get<SchemaPublishedVersionRes[]>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/versions`
    );
  }

  loadDraftChangeHistory(projectId: string, databaseId: string): Observable<ChangeHistoryRes[]> {
    return this._http.get<ChangeHistoryRes[]>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/draft/changes`
    );
  }

  restoreSchemaVersion(
    projectId: string,
    databaseId: string,
    versionNumber: number,
    body: RestorePublishedReq
  ): Observable<void> {
    return this._http.post<void>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/versions/${versionNumber}/restore`,
      body
    );
  }

  saveDraftToFork(projectId: string, databaseId: string, body: SaveDraftToForkReq): Observable<SchemaForkRes> {
    return this._http.post<SchemaForkRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/fork/save-from-draft`,
      body
    );
  }

  upsertDraftLayout(projectId: string, databaseId: string, body: UpsertLayoutReq): Observable<void> {
    return this._http.put<void>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/layout/draft`,
      body
    );
  }

  getDraftLayout(projectId: string, databaseId: string): Observable<LayoutRes> {
    return this._http.get<LayoutRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/layout/draft`
    );
  }

  getLayout(projectId: string, databaseId: string): Observable<LayoutRes> {
    return this._http.get<LayoutRes>(
      `${this.getBaseUrl(projectId)}/${databaseId}/schema/layout`
    );
  }

  private getBaseUrl(projectId: string): string {
    return `${this.appConfig.baseUrl}/api/projects/${projectId}/databases`;
  }
}
