import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable} from 'rxjs';
import {CreateProjectReq} from '@api/project/models/create-project.req';
import {UpdateProjectReq} from '@api/project/models/update-project.req';
import {ProjectRes} from '@api/project/models/project.res';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {}

  private get baseUrl(): string {
    return `${this.appConfig.baseUrl}/api/projects`;
  }

  create(body: CreateProjectReq): Observable<ProjectRes> {
    return this._http.post<ProjectRes>(this.baseUrl, body);
  }

  getById(id: string): Observable<ProjectRes> {
    return this._http.get<ProjectRes>(`${this.baseUrl}/${id}`);
  }

  update(id: string, body: UpdateProjectReq): Observable<void> {
    return this._http.put<void>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: string): Observable<void> {
    return this._http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getByOrganization(orgHash: string): Observable<ProjectRes[]> {
    return this._http.get<ProjectRes[]>(`${this.baseUrl}/by-organization/${orgHash}`);
  }
}
