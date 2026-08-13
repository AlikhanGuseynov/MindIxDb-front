import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostListener,
  inject,
  OnDestroy,
  OnInit
} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {AsyncPipe, NgClass, NgForOf, NgIf} from '@angular/common';
import {AvatarModule} from 'primeng/avatar';
import {ButtonModule} from 'primeng/button';
import {DividerModule} from 'primeng/divider';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';
import {AuthService} from '@api/auth/auth.service';
import {AppStoreService} from '@shared/service/app-store.service';
import {ProfileRes} from '@api/profile/models/profile.res';
import {ChatService} from '@api/chat/chat.service';
import {UserChatListItemRes} from '@api/chat/models/user-chat-list-item.res';
import {finalize, Subscription} from 'rxjs';
import {Tooltip} from 'primeng/tooltip';
import {SignalrService} from '@shared/service/signalr.service';
import {RecentChatsService} from '@shared/service/recent-chats.service';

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
    AsyncPipe,
    Tooltip
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class SidebarComponent implements OnInit, OnDestroy {
  isCollapsed = false;
  isMobile = false;
  isMobileOpen = false;
  _router = inject(Router);
  userMenuItems: MenuItem[] = [
    {
      label: 'Logout',
      icon: 'pi pi-sign-out',
      command: () => this.logout()
    },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      command: () => this._router.navigate(['/settings'])
    },
  ];

  navigationItems: NavigationItem[] = [
    {
      label: 'Main',
      route: '',
      icon: 'pi pi-comments'
    },
    // {
    //   label: 'Dashboard',
    //   route: 'dashboard',
    //   icon: 'pi pi-chart-bar'
    // },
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
  ];

  recentChats: UserChatListItemRes[] = [];
  isLoadingChats = false;
  hasMoreChats = true;

  private readonly chatsPageSize = 5;
  private chatsPage = 1;
  private readonly mobileBreakpoint = 1024;
  private readonly subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private appStoreService: AppStoreService,
    private chatService: ChatService,
    private signalrService: SignalrService,
    private recentChatsService: RecentChatsService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.syncSidebarState();
    this.syncViewportState();
    this.loadChats();
    this.subscribeToChatRenames();
    this.subscribeToChatUpserts();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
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

  loadChats(): void {
    if (this.isLoadingChats) return;

    this.isLoadingChats = true;
    this.chatService.getMyChats({ page: this.chatsPage, limit: this.chatsPageSize })
      .pipe(finalize(() => {
        this.isLoadingChats = false;
        this.cdr.markForCheck();
      }))
      .subscribe(chats => {
        // Чат, добавленный локально при отправке первого сообщения, сдвигает окно
        // пагинации и вернётся с сервера ещё раз — в списке он должен остаться один.
        const known = new Set(this.recentChats.map(chat => chat.id));

        this.recentChats = [...this.recentChats, ...chats.filter(chat => !known.has(chat.id))];
        this.hasMoreChats = chats.length === this.chatsPageSize;
      });
  }

  loadMoreChats(): void {
    this.chatsPage += 1;
    this.loadChats();
  }

  navigateToChat(chat: UserChatListItemRes): void {
    this.handleNavClick();
    this._router.navigate(['/chat', chat.id]);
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

  /**
   * Имя чата приходит с задержкой: сервер генерирует его по первому вопросу,
   * когда список в сайдбаре уже отрисован со служебным названием.
   */
  private subscribeToChatRenames(): void {
    this.subscriptions.add(
      this.signalrService.onChatRenamed$().subscribe(event => {
        const chat = this.recentChats.find(item => item.id === event.chatId);
        if (!chat) {
          return;
        }

        chat.name = event.name;
        this.cdr.markForCheck();
      })
    );
  }

  /**
   * Чат, созданный уже после загрузки списка, добавляем сверху — список
   * отсортирован по дате создания. Известный чат не трогаем: его имя в списке
   * настоящее, а сообщение порядок не меняет.
   */
  private subscribeToChatUpserts(): void {
    this.subscriptions.add(
      this.recentChatsService.onUpserted$().subscribe(chat => {
        if (this.recentChats.some(item => item.id === chat.id)) {
          return;
        }

        this.recentChats = [chat, ...this.recentChats];
        this.cdr.markForCheck();
      })
    );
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
