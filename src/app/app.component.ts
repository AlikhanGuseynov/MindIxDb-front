import {Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {Toast} from 'primeng/toast';
import {AuthService} from '@api/auth/auth.service';
import {ProfileService} from '@api/profile/profile.service';
import {take, tap} from 'rxjs';
import {ProfileRes} from '@api/profile/models/profile.res';
import {AppStoreService} from '@shared/service/app-store.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'mindIxDb-ui';

  constructor(
    private authService: AuthService,
    private profileService: ProfileService,
    private appStoreService: AppStoreService,
  ) {
    this.checkAndLoadUserProfile()
  }

  checkAndLoadUserProfile() {
    if (this.authService.getToken()) {
      this.profileService.getMe()
        .pipe(
          take(1),
          tap((res: ProfileRes) => {
            this.appStoreService.setUser(res);
          })
        )
        .subscribe()
    }
  }


}
