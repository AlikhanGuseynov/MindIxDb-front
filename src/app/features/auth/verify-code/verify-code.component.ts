import {ChangeDetectionStrategy, Component, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {ResetPasswordFlowService} from '@shared/service/reset-password-flow.service';
import {catchError, EMPTY, finalize, interval, Subscription, take, tap} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';
import {VerifyResetCodeReqDto} from '@api/auth/models/verify-reset-code.req';
import {ForgotPasswordReqDto} from '@api/auth/models/forgot-password.req';
import {ErrorRes} from '@shared/models/error.res';
import {getAuthErrorMessage} from '../helpers/auth-error-messages';

@Component({
  selector: 'app-verify-code',
  imports: [ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule],
  templateUrl: './verify-code.component.html',
  styleUrl: './verify-code.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class VerifyCodeComponent implements OnInit, OnDestroy {
  isSubmitting = false;
  isResending = false;
  resendSeconds = 0;
  private resendSubscription?: Subscription;

  form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
  });

  constructor(
    private authService: AuthService,
    private router: Router,
    private resetPasswordFlowService: ResetPasswordFlowService,
    private notificationService: NotificationService,
    private formBuilder: FormBuilder
  ) {
  }

  ngOnInit(): void {
    const state = this.resetPasswordFlowService.getState();
    if (!state?.email) {
      this.router.navigate(['/auth/forgot-password']);
      return;
    }

    this.form.patchValue({email: state.email});
  }

  ngOnDestroy(): void {
    this.resendSubscription?.unsubscribe();
  }

  submit(): void {
    if (this.isSubmitting || this.form.invalid) {
      return;
    }

    const payload: VerifyResetCodeReqDto = {
      email: this.form.value.email ?? '',
      code: this.form.value.code ?? ''
    };

    this.isSubmitting = true;
    this.authService.verifyResetCode(payload)
      .pipe(
        take(1),
        tap(() => {
          this.resetPasswordFlowService.setCode(payload.code);
          this.router.navigate(['/auth/set-new-password']);
        }),
        catchError((err) => {
          this.showAuthErrors(err?.error);
          return EMPTY;
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }

  resendCode(): void {
    if (this.isResending || this.resendSeconds > 0) {
      return;
    }

    const email = this.form.value.email;
    if (!email) {
      return;
    }

    const payload = new ForgotPasswordReqDto();
    payload.email = email;

    this.isResending = true;
    this.authService.forgotPassword(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Мы отправили код, если email существует.');
          this.startCooldown();
        }),
        catchError(() => {
          this.notificationService.showError('Не удалось отправить код. Попробуйте позже.');
          return EMPTY;
        }),
        finalize(() => {
          this.isResending = false;
        })
      )
      .subscribe();
  }

  private startCooldown(): void {
    this.resendSeconds = 30;
    this.resendSubscription?.unsubscribe();
    this.resendSubscription = interval(1000)
      .pipe(take(30))
      .subscribe(() => {
        this.resendSeconds = Math.max(0, this.resendSeconds - 1);
      });
  }

  private showAuthErrors(error: ErrorRes[] | ErrorRes | null | undefined): void {
    if (!error) {
      this.notificationService.showError('Не удалось подтвердить код.');
      return;
    }

    const errors = Array.isArray(error) ? error : [error];
    const messages = errors
      .map((item) => getAuthErrorMessage(item))
      .filter((message): message is string => Boolean(message));

    if (!messages.length) {
      this.notificationService.showError('Не удалось подтвердить код.');
      return;
    }

    messages.forEach((message) => this.notificationService.showError(message));
  }
}
