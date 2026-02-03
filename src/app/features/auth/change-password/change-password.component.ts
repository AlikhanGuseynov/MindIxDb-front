import {ChangeDetectionStrategy, Component} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {NotificationService} from '@shared/service/notification.service';
import {UpdatePasswordReqDto} from '@api/auth/models/update-password.req';
import {catchError, EMPTY, finalize, take, tap} from 'rxjs';
import {ErrorRes} from '@shared/models/error.res';
import {getAuthErrorMessage} from '../helpers/auth-error-messages';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class ChangePasswordComponent {
  isSubmitting = false;

  form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    oldPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    private formBuilder: FormBuilder
  ) {
  }

  submit(): void {
    if (this.isSubmitting || this.form.invalid) {
      return;
    }

    const payload: UpdatePasswordReqDto = {
      email: this.form.value.email ?? '',
      oldPassword: this.form.value.oldPassword ?? '',
      newPassword: this.form.value.newPassword ?? ''
    };

    this.isSubmitting = true;
    this.authService.changePassword(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Пароль обновлён.');
          this.form.reset();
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
