import {ChangeDetectionStrategy, Component, DestroyRef, inject, Input, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { TextareaModule } from 'primeng/textarea';
import { FileUploadModule, FileUploadHandlerEvent } from 'primeng/fileupload';
import { SkeletonModule } from 'primeng/skeleton';
import { AvatarModule } from 'primeng/avatar';
import { ProfileFacade, ProfileFormValue } from '../profile.facade';
import { ProfileRes } from '@api/profile/models/profile.res';
import { NotificationService } from '@shared/service/notification.service';
import {filter, finalize, take, tap} from 'rxjs';
import {AppStoreService} from '@shared/service/app-store.service';

interface SelectOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    TextareaModule,
    FileUploadModule,
    SkeletonModule,
    AvatarModule
  ],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfilePageComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private profileFacade = inject(ProfileFacade);
  private appStoreService = inject(AppStoreService);
  @Input() embedded = false;
  profile$ = this.profileFacade.profile$;
  isLoading$ = this.profileFacade.isLoading$;
  isSaving$ = this.profileFacade.isSaving$;
  isAvatarUploading$ = this.profileFacade.isAvatarUploading$;

  languageOptions: SelectOption[] = [
    { label: 'Russian', value: 'ru' },
    { label: 'English', value: 'en' },
    { label: 'Azerbaijani', value: 'az' }
  ];

  themeOptions: SelectOption[] = [
    { label: 'System', value: 'system' },
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' }
  ];

  form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    surname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    email: [{ value: '', disabled: true }, [Validators.email]],
    timezone: ['', [Validators.maxLength(64)]],
    language: ['', [Validators.maxLength(64)]],
    uiTheme: ['system', [Validators.maxLength(64)]],
    jobTitle: ['', [Validators.maxLength(100)]],
    company: ['', [Validators.maxLength(100)]],
    bio: ['', [Validators.maxLength(500)]]
  });

  constructor(
    private notificationService: NotificationService,
    private destroyRef: DestroyRef
  ) {}

  ngOnInit(): void {
    this.profileFacade.loadProfile();
    this.profile$
      .pipe(
        filter((profile): profile is ProfileRes => !!profile),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((profile) => {
        this.appStoreService.setUser(profile)
        this.resetForm(profile);
      });
  }

  save(): void {
    if (this.form.invalid || this.form.pristine) {
      return;
    }

    const payload = this.form.getRawValue() as ProfileFormValue;
    this.profileFacade
      .saveProfile(payload)
      .pipe(
        take(1),
        tap(() => this.notificationService.showSuccess('Profile updated'))
      )
      .subscribe();
  }

  cancel(): void {
    const profile = this.profileFacade.getProfileSnapshot();
    if (!profile) {
      return;
    }

    this.resetForm(profile);
  }

  uploadAvatar(event: FileUploadHandlerEvent): void {
    const file = event.files?.[0];
    if (!file) {
      return;
    }

    this.profileFacade
      .uploadAvatar(file)
      .pipe(
        take(1),
        tap(() => this.notificationService.showSuccess('Avatar updated')),
        // @ts-ignore
        finalize(() => event.options?.clear())
      )
      .subscribe();
  }

  removeAvatar(): void {
    this.profileFacade
      .removeAvatar()
      .pipe(
        take(1),
        tap(() => this.notificationService.showSuccess('Avatar removed'))
      )
      .subscribe();
  }

  initials(profile: ProfileRes): string {
    const name = profile.name?.trim() || '';
    const surname = profile.surname?.trim() || '';
    const initials = `${name.charAt(0)}${surname.charAt(0)}`.toUpperCase();
    return initials || 'U';
  }

  private resetForm(profile: ProfileRes): void {
    this.form.reset(
      {
        name: profile.name ?? '',
        surname: profile.surname ?? '',
        email: profile.email ?? '',
        timezone: profile.timezone ?? '',
        language: profile.language ?? '',
        uiTheme: profile.uiTheme ?? 'system',
        jobTitle: profile.jobTitle ?? '',
        company: profile.company ?? '',
        bio: profile.bio ?? ''
      },
      { emitEvent: false }
    );
    this.form.markAsPristine();
  }
}
