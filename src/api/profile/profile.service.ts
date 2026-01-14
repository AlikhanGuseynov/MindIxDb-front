import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '@shared/service/app-config.service';
import { ProfileRes } from '@api/profile/models/profile.res';
import { UpdateMyProfileReq } from '@api/profile/models/update-my-profile.req';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  constructor(
    private http: HttpClient,
    private appConfig: AppConfigService
  ) {}

  getMe(): Observable<ProfileRes> {
    return this.http.get<ProfileRes>(`${this.baseUrl}/me`);
  }

  updateMe(body: UpdateMyProfileReq): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/me`, body);
  }

  uploadAvatar(file: File): Observable<void> {
    const formData = new FormData();
    formData.append('File', file);
    return this.http.post<void>(`${this.baseUrl}/me/avatar`, formData);
  }

  removeAvatar(): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/me/avatar`);
  }

  private get baseUrl(): string {
    return `${this.appConfig.baseUrl}/api/profile`;
  }
}
