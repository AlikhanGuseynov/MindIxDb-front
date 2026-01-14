import {ChangeDetectionStrategy, Component} from '@angular/core';
import {AuthService} from '@api/auth/auth.service';
import {LoginReq} from '@api/auth/models/login.req';
import {take, tap} from 'rxjs';
import {LoginRes} from '@api/auth/models/login.res';
import {Router, RouterLink} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';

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

  data = new LoginReq();

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {
  }

  login() {
    this.authService.login(this.data)
      .pipe(
        take(1),
        tap((res: LoginRes) => {
          this.authService.setToken(res.token);
          this.router.navigate(['/']);
        })
      )
      .subscribe()
  }

}
