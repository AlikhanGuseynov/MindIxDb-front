import {ChangeDetectionStrategy, ChangeDetectorRef, Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {RegisterReq} from '@api/auth/models/register.req';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {catchError, finalize, of, take, tap} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';
import {extractAuthErrorCodes, getAuthErrorMessage} from '../auth-error-map';
import {PENDING_EMAIL_KEY} from '../auth.constants';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-register',
  imports: [
    FormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule,
    NgIf
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class RegisterComponent {
  private changeDetectorRef = inject(ChangeDetectorRef);

  data = new RegisterReq();
  isSubmitting = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {
  }

  register(): void {
    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.authService.register(this.data)
      .pipe(
        take(1),
        tap((response) => {
          const email = response.email || this.data.email;
          if (email) {
            sessionStorage.setItem(PENDING_EMAIL_KEY, email);
          }
          this.notificationService.showSuccess('Account created. Confirm your email to continue.');
          this.router.navigate(['/auth/confirm-email'], {queryParams: {email}});
        }),
        catchError((error) => {
          const message = getAuthErrorMessage(extractAuthErrorCodes(error)) ?? 'Не удалось создать аккаунт.';
          this.errorMessage = message;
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
