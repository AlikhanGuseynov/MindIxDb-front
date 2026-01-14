import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, finalize, switchMap, tap } from 'rxjs';
import { ProfileService } from '@api/profile/profile.service';
import { ProfileRes } from '@api/profile/models/profile.res';
import { UpdateMyProfileReq } from '@api/profile/models/update-my-profile.req';

export interface ProfileFormValue {
  name: string;
  surname: string;
  email: string;
  timezone: string;
  language: string;
  uiTheme: string;
  jobTitle: string;
  company: string;
  bio: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileFacade {
  private profileSubject = new BehaviorSubject<ProfileRes | null>(null);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private savingSubject = new BehaviorSubject<boolean>(false);
  private avatarUploadingSubject = new BehaviorSubject<boolean>(false);

  profile$ = this.profileSubject.asObservable();
  isLoading$ = this.loadingSubject.asObservable();
  isSaving$ = this.savingSubject.asObservable();
  isAvatarUploading$ = this.avatarUploadingSubject.asObservable();

  constructor(private profileService: ProfileService) {}

  loadProfile(): void {
    this.loadingSubject.next(true);
    this.profileService
      .getMe()
      .pipe(
        tap((profile) => this.profileSubject.next(profile)),
        finalize(() => this.loadingSubject.next(false))
      )
      .subscribe();
  }

  saveProfile(formValue: ProfileFormValue): Observable<ProfileRes> {
    const payload = this.buildUpdateRequest(formValue);
    this.savingSubject.next(true);
    return this.profileService.updateMe(payload).pipe(
      switchMap(() => this.profileService.getMe()),
      tap((profile) => this.profileSubject.next(profile)),
      finalize(() => this.savingSubject.next(false))
    );
  }

  uploadAvatar(file: File): Observable<ProfileRes> {
    this.avatarUploadingSubject.next(true);
    return this.profileService.uploadAvatar(file).pipe(
      switchMap(() => this.profileService.getMe()),
      tap((profile) => this.profileSubject.next(profile)),
      finalize(() => this.avatarUploadingSubject.next(false))
    );
  }

  removeAvatar(): Observable<ProfileRes> {
    this.avatarUploadingSubject.next(true);
    return this.profileService.removeAvatar().pipe(
      switchMap(() => this.profileService.getMe()),
      tap((profile) => this.profileSubject.next(profile)),
      finalize(() => this.avatarUploadingSubject.next(false))
    );
  }

  getProfileSnapshot(): ProfileRes | null {
    return this.profileSubject.value;
  }

  private buildUpdateRequest(formValue: ProfileFormValue): UpdateMyProfileReq {
    const payload = new UpdateMyProfileReq();
    payload.name = this.nullIfEmpty(formValue.name);
    payload.surname = this.nullIfEmpty(formValue.surname);
    payload.timezone = this.nullIfEmpty(formValue.timezone);
    payload.language = this.nullIfEmpty(formValue.language);
    payload.uiTheme = this.nullIfEmpty(formValue.uiTheme);
    payload.jobTitle = this.nullIfEmpty(formValue.jobTitle);
    payload.company = this.nullIfEmpty(formValue.company);
    payload.bio = this.nullIfEmpty(formValue.bio);
    return payload;
  }

  private nullIfEmpty(value: string): string | null {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  }
}
