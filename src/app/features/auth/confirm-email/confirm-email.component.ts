import {ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {ConfirmEmailReq} from '@api/auth/models/confirm-email.req';
import {ResendConfirmEmailReq} from '@api/auth/models/resend-confirm-email.req';
import {NotificationService} from '@shared/service/notification.service';
import {ProfileService} from '@api/profile/profile.service';
import {AppStoreService} from '@shared/service/app-store.service';
import {catchError, finalize, of, Subscription, switchMap, take, tap, timer} from 'rxjs';
import {extractAuthErrorCodes, getAuthErrorMessage} from '../auth-error-map';
import {DEFAULT_RESEND_COOLDOWN_SECONDS, PENDING_EMAIL_KEY} from '../auth.constants';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-confirm-email',
  standalone: true,
  imports: [FormsModule, RouterLink, ButtonModule, InputTextModule, NgIf],
  templateUrl: './confirm-email.component.html',
  styleUrl: './confirm-email.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConfirmEmailComponent implements OnInit {
  private changeDetectorRef = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  email = '';
  code = '';
  emailReadonly = false;
  isSubmitting = false;
  isResending = false;
  errorMessage = '';
  resendCooldown = 0;
  private resendCooldownSub?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService,
    private profileService: ProfileService,
    private appStoreService: AppStoreService
  ) {}

  ngOnInit(): void {
    const queryEmail = this.route.snapshot.queryParamMap.get('email');
    const queryCode = this.route.snapshot.queryParamMap.get('code');
    const storedEmail = sessionStorage.getItem(PENDING_EMAIL_KEY);
    this.email = queryEmail || storedEmail || '';
    this.emailReadonly = !!queryEmail;

    if (queryEmail && queryCode && queryCode.length === 6) {
      this.code = queryCode;
      this.confirmEmail();
    }
  }

  confirmEmail(): void {
    if (this.isSubmitting || !this.email || this.code.length !== 6) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    const payload = new ConfirmEmailReq();
    payload.email = this.email.trim();
    payload.code = this.code;

    this.authService.confirmEmail(payload)
      .pipe(
        take(1),
        switchMap(() => this.profileService.getMe().pipe(
          take(1),
          tap((profile) => this.appStoreService.setUser(profile)),
          catchError(() => of(null))
        )),
        tap(() => {
          sessionStorage.removeItem(PENDING_EMAIL_KEY);
          this.notificationService.showSuccess('Email подтверждён. Добро пожаловать!');
          this.router.navigate(['/']);
        }),
        catchError((error) => {
          this.errorMessage = getAuthErrorMessage(extractAuthErrorCodes(error)) ?? 'Не удалось подтвердить email.';
          this.changeDetectorRef.markForCheck();
          return of(null);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }

  resendCode(): void {
    if (this.isResending || !this.email || this.resendCooldown > 0) {
      return;
    }

    this.isResending = true;
    this.errorMessage = '';

    const payload = new ResendConfirmEmailReq();
    payload.email = this.email.trim();

    this.authService.resendConfirmEmail(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Код отправлен. Проверьте почту.');
          this.startResendCooldown(DEFAULT_RESEND_COOLDOWN_SECONDS);
        }),
        catchError((error) => {
          this.errorMessage = getAuthErrorMessage(extractAuthErrorCodes(error)) ?? 'Не удалось отправить код.';
          this.changeDetectorRef.markForCheck();
          return of(null);
        }),
        finalize(() => {
          this.isResending = false;
        })
      )
      .subscribe();
  }

  onCodeInput(): void {
    this.code = this.code.replace(/\D/g, '').slice(0, 6);
  }

  private startResendCooldown(seconds: number): void {
    this.resendCooldownSub?.unsubscribe();
    this.resendCooldown = seconds;

    this.resendCooldownSub = timer(0, 1000)
      .pipe(
        take(seconds + 1),
        tap((tick) => {
          this.resendCooldown = Math.max(seconds - tick, 0);
          this.changeDetectorRef.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }
}
