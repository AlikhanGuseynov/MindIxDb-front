import { Injectable } from '@angular/core';
import {BehaviorSubject, map} from 'rxjs';
import {ProfileRes} from '@api/profile/models/profile.res';

interface AppState {
  profile: ProfileRes | null;
  loading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AppStoreService {
  private state$ = new BehaviorSubject<AppState>({
    profile: null,
    loading: false
  });

  select<K extends keyof AppState>(key: K) {
    return this.state$.pipe(map(state => state[key]));
  }

  setUser(profile: ProfileRes) {
    this.patch({ profile });
  }

  private patch(partial: Partial<AppState>) {
    this.state$.next({
      ...this.state$.value,
      ...partial
    });
  }
}
