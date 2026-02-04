import {ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject} from '@angular/core';
import {AuthService} from '@api/auth/auth.service';
import {LoginReq} from '@api/auth/models/login.req';
import {catchError, finalize, of, Subscription, switchMap, take, tap, timer} from 'rxjs';
import {Router, RouterLink} from '@angular/router';
import {FormsModule} from '@angular/forms';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {NotificationService} from '@shared/service/notification.service';
import {ProfileService} from '@api/profile/profile.service';
import {AppStoreService} from '@shared/service/app-store.service';
import {extractAuthErrorCodes, getAuthErrorMessage} from '../auth-error-map';
import {PENDING_EMAIL_KEY} from '../auth.constants';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [
    FormsModule,
    RouterLink,
    ButtonModule,
    InputTextModule,
    NgIf
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class LoginComponent {
  private changeDetectorRef = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  data = new LoginReq();
  isSubmitting = false;
  errorMessage = '';
  showConfirmEmailAction = false;
  loginCooldown = 0;
  private loginCooldownSub?: Subscription;

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private profileService: ProfileService,
    private appStoreService: AppStoreService
  ) {
  }

  login() {
    if (this.isSubmitting || this.loginCooldown > 0) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.showConfirmEmailAction = false;
    this.authService.login(this.data)
      .pipe(
        take(1),
        switchMap(() => this.profileService.getMe().pipe(
          take(1),
          tap((profile) => {
            this.appStoreService.setUser(profile);
          }),
          catchError(() => of(null))
        )),
        tap(() => {
          this.notificationService.showSuccess('Welcome back!');
          this.router.navigate(['/']);
        }),
        catchError((error) => {
          const errorCodes = extractAuthErrorCodes(error);
          const primaryCode = errorCodes[0] ?? '';
          const mappedMessage = getAuthErrorMessage(errorCodes) ?? 'Не удалось выполнить вход.';

          this.errorMessage = mappedMessage;
          this.showConfirmEmailAction = primaryCode === 'EmailNotConfirmed';

          if (primaryCode === 'LoginRateLimited') {
            this.startLoginCooldown(60);
          }

          this.changeDetectorRef.markForCheck();
          return of(null);
        }),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe()
  }

  goToConfirmEmail(): void {
    const email = this.data.email?.trim();
    if (!email) {
      return;
    }

    sessionStorage.setItem(PENDING_EMAIL_KEY, email);
    this.router.navigate(['/auth/confirm-email'], {queryParams: {email}});
  }

  private startLoginCooldown(seconds: number): void {
    this.loginCooldownSub?.unsubscribe();
    this.loginCooldown = seconds;

    this.loginCooldownSub = timer(0, 1000)
      .pipe(
        take(seconds + 1),
        tap((tick) => {
          this.loginCooldown = Math.max(seconds - tick, 0);
          this.changeDetectorRef.markForCheck();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

}
