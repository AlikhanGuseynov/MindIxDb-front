import {ChangeDetectionStrategy, Component, HostListener, OnInit} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {AsyncPipe, NgClass, NgForOf, NgIf} from '@angular/common';
import {AvatarModule} from 'primeng/avatar';
import {ButtonModule} from 'primeng/button';
import {DividerModule} from 'primeng/divider';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';
import {AuthService} from '@api/auth/auth.service';
import {AppStoreService} from '@shared/service/app-store.service';
import {ProfileRes} from '@api/profile/models/profile.res';

interface NavigationItem {
  label: string;
  route: string;
  icon: string;
  active?: boolean;
}

const SIDEBAR_COLLAPSED_KEY = 'sidebarCollapsed';

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    NgForOf,
    NgIf,
    NgClass,
    AvatarModule,
    ButtonModule,
    DividerModule,
    MenuModule,
    AsyncPipe
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class SidebarComponent implements OnInit {
  isCollapsed = false;
  isMobile = false;
  isMobileOpen = false;
  userMenuItems: MenuItem[] = [
    {
      label: 'Logout',
      icon: 'pi pi-sign-out',
      command: () => this.logout()
    }
  ];

  navigationItems: NavigationItem[] = [
    {
      label: 'Main',
      route: '',
      icon: 'pi pi-comments'
    },
    {
      label: 'Dashboard',
      route: 'dashboard',
      icon: 'pi pi-chart-bar'
    },
    {
      label: 'Organizations',
      route: '/organization',
      icon: 'pi pi-building'
    },
    {
      label: 'Scripts',
      route: '/scripts',
      icon: 'pi pi-code'
    },
    {
      label: 'Settings',
      route: '/settings',
      icon: 'pi pi-cog'
    },
  ];

  private readonly mobileBreakpoint = 1024;

  constructor(
    private authService: AuthService,
    private appStoreService: AppStoreService,
  ) {}

  ngOnInit(): void {
    this.syncSidebarState();
    this.syncViewportState();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.syncViewportState();
  }

  get profile$() {
    return this.appStoreService.select('profile')
  }

  toggleCollapsed(): void {
    this.isCollapsed = !this.isCollapsed;
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(this.isCollapsed));
  }

  openMobile(): void {
    this.isMobileOpen = true;
  }

  closeMobile(): void {
    this.isMobileOpen = false;
  }

  handleNavClick(): void {
    if (this.isMobile) {
      this.closeMobile();
    }
  }

  initials(profile: ProfileRes): string {
    const name = profile.name?.trim() || '';
    const surname = profile.surname?.trim() || '';
    const initials = `${name.charAt(0)}${surname.charAt(0)}`.toUpperCase();
    return initials || 'U';
  }

  logout(): void {
    this.authService.logout();
  }

  private syncSidebarState(): void {
    const storedState = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    this.isCollapsed = storedState ? storedState === 'true' : false;
  }

  private syncViewportState(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth < this.mobileBreakpoint;

    if (this.isMobile) {
      this.isMobileOpen = false;
    } else if (wasMobile) {
      this.syncSidebarState();
    }
  }

}
