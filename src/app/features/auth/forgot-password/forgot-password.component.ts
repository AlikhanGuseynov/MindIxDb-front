import {ChangeDetectionStrategy, Component} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {ForgotPasswordReqDto} from '@api/auth/models/forgot-password.req';
import {catchError, EMPTY, finalize, take, tap} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';
import {ResetPasswordFlowService} from '@shared/service/reset-password-flow.service';

@Component({
  selector: 'app-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class ForgotPasswordComponent {
  isSubmitting = false;
  form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]]
  });

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private resetPasswordFlowService: ResetPasswordFlowService,
    private formBuilder: FormBuilder
  ) {
  }

  sendResetLink(): void {
    if (this.isSubmitting || this.form.invalid) {
      return;
    }

    const payload = new ForgotPasswordReqDto();
    payload.email = this.form.value.email ?? '';

    this.isSubmitting = true;
    this.authService.forgotPassword(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Мы отправили код, если email существует.');
          this.resetPasswordFlowService.setEmail(payload.email);
          this.router.navigate(['/auth/verify-code']);
        }),
        catchError((err) => {
          this.notificationService.showError('Не удалось отправить код. Попробуйте позже.');
          return EMPTY;
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }
}
