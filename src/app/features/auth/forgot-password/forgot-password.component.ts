import {ChangeDetectionStrategy, Component} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {ForgotPasswordReq} from '@api/auth/models/forgot-password.req';
import {finalize, take, tap} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, RouterLink, ButtonModule, InputTextModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class ForgotPasswordComponent {
  email = '';
  isSubmitting = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {
  }

  sendResetLink(): void {
    if (this.isSubmitting) {
      return;
    }

    const payload = new ForgotPasswordReq();
    payload.email = this.email;

    this.isSubmitting = true;
    this.authService.forgotPassword(payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Reset link sent. Check your email.');
          this.router.navigate(['/auth/login']);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }
}
