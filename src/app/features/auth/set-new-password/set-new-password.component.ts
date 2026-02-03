import {ChangeDetectionStrategy, Component, OnInit} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {ResetPasswordFlowService} from '@shared/service/reset-password-flow.service';
import {catchError, EMPTY, finalize, take, tap} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';
import {ResetPasswordByCodeReqDto} from '@api/auth/models/reset-password-by-code.req';
import {ErrorRes} from '@shared/models/error.res';
import {getAuthErrorMessage} from '../helpers/auth-error-messages';

@Component({
  selector: 'app-set-new-password',
  imports: [ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule],
  templateUrl: './set-new-password.component.html',
  styleUrl: './set-new-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class SetNewPasswordComponent implements OnInit {
  isSubmitting = false;

  form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]]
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
    if (!state?.email || !state.code) {
      this.router.navigate(['/auth/forgot-password']);
      return;
    }

    this.form.patchValue({
      email: state.email,
      code: state.code
    });
  }

  submit(): void {
    if (this.isSubmitting || this.form.invalid) {
      return;
    }

    const payload: ResetPasswordByCodeReqDto = {
      email: this.form.value.email ?? '',
      code: this.form.value.code ?? '',
      newPassword: this.form.value.newPassword ?? ''
    };

    this.isSubmitting = true;
    this.authService.resetPasswordByCode(payload)
      .pipe(
        take(1),
        tap(() => {
          this.resetPasswordFlowService.clear();
          this.notificationService.showSuccess('Пароль обновлён. Войдите снова.');
          this.authService.logout();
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

  private showAuthErrors(error: ErrorRes[] | ErrorRes | null | undefined): void {
    if (!error) {
      this.notificationService.showError('Не удалось обновить пароль.');
      return;
    }

    const errors = Array.isArray(error) ? error : [error];
    const messages = errors
      .map((item) => getAuthErrorMessage(item))
      .filter((message): message is string => Boolean(message));

    if (!messages.length) {
      this.notificationService.showError('Не удалось обновить пароль.');
      return;
    }

    messages.forEach((message) => this.notificationService.showError(message));
  }
}
