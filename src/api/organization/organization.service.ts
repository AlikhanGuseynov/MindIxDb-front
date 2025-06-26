import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {Observable, publishReplay, refCount, shareReplay} from 'rxjs';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {OrganizationReq} from '@api/organization/models/organization.req';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {

  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  private get baseUrl(): string {
    return `${this.appConfig.baseUrl}/api/organizations`;
  }

  getAll(): Observable<OrganizationRes[]> {
    return this._http.get<OrganizationRes[]>(this.baseUrl);
  }

  getById(id: string): Observable<OrganizationRes> {
    return this._http.get<OrganizationRes>(`${this.baseUrl}/${id}`);
  }

  create(body: OrganizationReq): Observable<OrganizationRes> {
    return this._http.post<OrganizationRes>(this.baseUrl, body);
  }

  update(id: string, body: OrganizationReq): Observable<OrganizationRes> {
    return this._http.put<OrganizationRes>(`${this.baseUrl}/${id}`, body);
  }

  delete(id: string): Observable<void> {
    return this._http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
