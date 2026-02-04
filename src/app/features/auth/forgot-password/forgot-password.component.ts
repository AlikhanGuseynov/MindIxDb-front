import {ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {ForgotPasswordReq} from '@api/auth/models/forgot-password.req';
import {catchError, finalize, of, take, tap} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';
import {VerifyResetCodeReq} from '@api/auth/models/verify-reset-code.req';
import {ResetPasswordByCodeReq} from '@api/auth/models/reset-password-by-code.req';
import {extractAuthErrorCodes, getAuthErrorMessage} from '../auth-error-map';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, RouterLink, ButtonModule, InputTextModule, NgIf],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class ForgotPasswordComponent {
  private changeDetectorRef = inject(ChangeDetectorRef);

  step = signal(1);
  email = '';
  code = '';
  newPassword = '';
  confirmPassword = '';
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {
  }

  submit(): void {
    if (this.step() === 1) {
      this.sendResetLink();
      return;
    }

    if (this.step() === 2) {
      this.verifyCode();
      return;
    }

    this.resetPassword();
  }

  sendResetLink(): void {
    if (this.isSubmitting) {
      return;
    }

    const payload = new ForgotPasswordReq();
    payload.email = this.email;

    this.isSubmitting = true;
    this.errorMessage = '';
    this.authService.forgotPassword(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Если email существует, мы отправили код для сброса.');
          this.step.set(2);
        }),
        catchError((error) => {
          this.errorMessage = getAuthErrorMessage(extractAuthErrorCodes(error)) ?? 'Не удалось отправить код.';
          this.changeDetectorRef.markForCheck();
          return of(null);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }

  verifyCode(): void {
    if (this.isSubmitting) {
      return;
    }

    if (!this.email.trim() || !this.code.trim()) {
      this.errorMessage = 'Введите email и код.';
      this.changeDetectorRef.markForCheck();
      return;
    }

    const payload = new VerifyResetCodeReq();
    payload.email = this.email.trim();
    payload.code = this.code.trim();

    this.isSubmitting = true;
    this.errorMessage = '';

    this.authService.verifyResetCode(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Код подтверждён. Установите новый пароль.');
          this.step.set(3);
        }),
        catchError((error) => {
          this.errorMessage = getAuthErrorMessage(extractAuthErrorCodes(error)) ?? 'Не удалось проверить код.';
          this.changeDetectorRef.markForCheck();
          return of(null);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }

  resetPassword(): void {
    if (this.isSubmitting) {
      return;
    }

    if (!this.email.trim() || !this.code.trim()) {
      this.errorMessage = 'Введите email и код.';
      this.changeDetectorRef.markForCheck();
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage = 'Пароли не совпадают.';
      this.changeDetectorRef.markForCheck();
      return;
    }

    const payload = new ResetPasswordByCodeReq();
    payload.email = this.email.trim();
    payload.code = this.code.trim();
    payload.newPassword = this.newPassword;

    this.isSubmitting = true;
    this.errorMessage = '';

    this.authService.resetPasswordByCode(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Пароль обновлён. Войдите с новым паролем.');
          this.router.navigate(['/auth/login']);
        }),
        catchError((error) => {
          this.errorMessage = getAuthErrorMessage(extractAuthErrorCodes(error)) ?? 'Не удалось обновить пароль.';
          this.changeDetectorRef.markForCheck();
          return of(null);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }
}
