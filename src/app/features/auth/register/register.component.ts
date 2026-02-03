import {ChangeDetectionStrategy, Component} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {RegisterReqDto} from '@api/auth/models/register.req';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '@api/auth/auth.service';
import {finalize, take, tap} from 'rxjs';
import {NotificationService} from '@shared/service/notification.service';

@Component({
  selector: 'app-register',
  imports: [
    FormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class RegisterComponent {
  data = new RegisterReqDto();
  isSubmitting = false;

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
    this.authService.register(this.data)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Account created. Please sign in.');
          this.router.navigate(['/auth/login']);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe();
  }
}
