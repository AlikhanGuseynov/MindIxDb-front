import {ChangeDetectionStrategy, Component, HostListener, OnInit} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {AsyncPipe, NgClass, NgForOf, NgIf} from '@angular/common';
import {SafeHtmlPipe} from 'primeng/menu';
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
    SafeHtmlPipe,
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
      label: 'Dashboard',
      route: '',
      icon: '<svg fill="none" width="15px" height="15px" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z"></path></svg>'
    },
    {
      label: 'Organizations',
      route: '/organization',
      icon: '<svg fill="none" width="15px" height="15px" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>'
    },
    {
      label: 'Scripts',
      route: '/scripts',
      icon: '<svg fill="none" width="15px" height="15px" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>'
    },
    {
      label: 'Settings',
      route: '/settings',
      icon: '<svg fill="none" width="15px" height="15px" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>'
    },
    {
      label: 'Members',
      route: '/members',
      icon: '<svg fill="none" width="15px" height="15px" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path></svg>'
    },
    {
      label: 'Chat',
      route: '/chat',
      icon: '<svg fill="none" width="15px" height="15px" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>'
    }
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
