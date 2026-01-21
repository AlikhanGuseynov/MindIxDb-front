import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {AvatarModule} from 'primeng/avatar';
import {HeaderService} from '@shared/service/header.service';
import {filter} from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [
    ButtonModule,
    AvatarModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent {
  private headerService = inject(HeaderService);
  private router = inject(Router);

  // Signals Ð¸Ð· ÑÐµÑ€Ð²Ð¸ÑÐ°
  title = this.headerService.title;
  subtitle = this.headerService.subtitle;
  actions = this.headerService.actions;
  private routeTitle = signal<string>('');

  effectiveTitle = computed(() => this.title() || this.routeTitle());

  constructor() {
    this.updateRouteTitle();
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.updateRouteTitle());
  }

  private updateRouteTitle(): void {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }

    const title = route.data?.['title'];
    this.routeTitle.set(typeof title === 'string' ? title : '');
  }

  onActionClick(actionId: string): void {
    this.headerService.triggerAction(actionId);
  }
}
