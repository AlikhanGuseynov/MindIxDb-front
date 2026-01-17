import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable} from 'rxjs';
import {CreateSavedScriptReq} from '@api/saved-scripts/models/create-saved-script.req';
import {CreateSavedScriptRes} from '@api/saved-scripts/models/create-saved-script.res';
import {UpdateSavedScriptReq} from '@api/saved-scripts/models/update-saved-script.req';
import {UpdateSavedScriptRes} from '@api/saved-scripts/models/update-saved-script.res';
import {RunSavedScriptReq} from '@api/saved-scripts/models/run-saved-script.req';
import {RunSavedScriptRes} from '@api/saved-scripts/models/run-saved-script.res';
import {ShareSavedScriptReq} from '@api/saved-scripts/models/share-saved-script.req';
import {ShareSavedScriptRes} from '@api/saved-scripts/models/share-saved-script.res';
import {SearchSavedScriptsRes} from '@api/saved-scripts/models/search-saved-scripts.res';
import {GetScriptsOverviewRes} from '@api/saved-scripts/models/get-scripts-overview.res';
import {ScriptSummaryRes} from '@api/saved-scripts/models/script-summary.res';

@Injectable({
  providedIn: 'root'
})
export class SavedScriptsService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  create(projectId: string, body: CreateSavedScriptReq): Observable<CreateSavedScriptRes> {
    return this._http.post<CreateSavedScriptRes>(this.getBaseUrl(projectId), body);
  }

  getById(projectId: string, scriptId: string): Observable<CreateSavedScriptRes> {
    return this._http.get<CreateSavedScriptRes>(`${this.getBaseUrl(projectId)}/${scriptId}`);
  }

  update(projectId: string, scriptId: string, body: UpdateSavedScriptReq): Observable<UpdateSavedScriptRes> {
    return this._http.patch<UpdateSavedScriptRes>(`${this.getBaseUrl(projectId)}/${scriptId}`, body);
  }

  run(projectId: string, scriptId: string, body: RunSavedScriptReq = {}): Observable<RunSavedScriptRes> {
    return this._http.post<RunSavedScriptRes>(`${this.getBaseUrl(projectId)}/${scriptId}/run`, body);
  }

  share(projectId: string, scriptId: string, body: ShareSavedScriptReq): Observable<ShareSavedScriptRes> {
    return this._http.post<ShareSavedScriptRes>(`${this.getBaseUrl(projectId)}/${scriptId}/share`, body);
  }

  search(projectId: string, query?: string, limit?: number): Observable<SearchSavedScriptsRes> {
    let params = new HttpParams();
    if (query !== undefined) {
      params = params.set('query', query);
    }
    if (limit !== undefined) {
      params = params.set('limit', limit);
    }
    return this._http.get<SearchSavedScriptsRes>(`${this.getBaseUrl(projectId)}/search`, {params});
  }

  getOverview(query?: string, projectId?: string, limitPerProject?: number): Observable<ScriptSummaryRes[]> {
    let params = new HttpParams();
    if (query !== undefined) {
      params = params.set('query', query);
    }
    if (projectId !== undefined) {
      params = params.set('projectId', projectId);
    }
    if (limitPerProject !== undefined) {
      params = params.set('limitPerProject', limitPerProject);
    }
    return this._http.get<ScriptSummaryRes[]>(`${this.appConfig.baseUrl}/api/scripts/overview`, {params});
  }

  private getBaseUrl(projectId: string): string {
    return `${this.appConfig.baseUrl}/api/projects/${projectId}/scripts`;
  }
}
