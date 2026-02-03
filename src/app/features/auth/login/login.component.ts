import {ChangeDetectionStrategy, Component} from '@angular/core';
import {AuthService} from '@api/auth/auth.service';
import {LoginReqDto} from '@api/auth/models/login.req';
import {finalize, take, tap} from 'rxjs';
import {Router, RouterLink} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {NotificationService} from '@shared/service/notification.service';

@Component({
  selector: 'app-login',
  imports: [
    FormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class LoginComponent {

  data = new LoginReqDto();
  isSubmitting = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {
  }

  login() {
    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;
    this.authService.login(this.data)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Welcome back!');
          this.router.navigate(['/']);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe()
  }

}
