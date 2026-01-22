import {ChangeDetectionStrategy, Component, DestroyRef, OnInit, ViewChild, inject, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MenuModule} from 'primeng/menu';
import {TableModule} from 'primeng/table';
import {ButtonModule} from 'primeng/button';
import {TagModule} from 'primeng/tag';
import {Tooltip} from 'primeng/tooltip';
import {ConfirmDialog} from 'primeng/confirmdialog';
import {ConfirmationService, MenuItem, MessageService} from 'primeng/api';
import {Menu} from 'primeng/menu';
import {forkJoin, Subject, combineLatest, of} from 'rxjs';
import {catchError, finalize, map, startWith, switchMap, tap} from 'rxjs/operators';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {SubscriptionsApi} from '@api/subscriptions/subscriptions.api';
import {SubscriptionResDto, TelegramConnectionResDto} from '@api/subscriptions/subscriptions.models';
import {
  getPrimaryErrorMessage,
  getRunStatusLabel,
  getRunStatusSeverity,
  parseBackendErrors,
  scheduleSummary
} from '../../subscriptions.utils';

@Component({
  selector: 'app-subscriptions-list-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MenuModule,
    TableModule,
    ButtonModule,
    TagModule,
    Tooltip,
    ConfirmDialog
  ],
  providers: [ConfirmationService],
  templateUrl: './subscriptions-list-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SubscriptionsListPageComponent implements OnInit {
  private subscriptionsApi = inject(SubscriptionsApi);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroyRef = inject(DestroyRef);

  @ViewChild('menu') menu?: Menu;

  projectId = signal<string>('');
  subscriptions = signal<SubscriptionResDto[]>([]);
  telegramMap = signal<Record<string, TelegramConnectionResDto>>({});
  loading = signal(false);
  errors = signal<string[]>([]);
  accessDenied = signal(false);

  selectedSubscription: SubscriptionResDto | null = null;
  menuItems: MenuItem[] = [];

  private refresh$ = new Subject<void>();

  ngOnInit(): void {
    const projectId$ = this.route.paramMap.pipe(
      map(params => params.get('projectId') || ''),
      tap(projectId => this.projectId.set(projectId))
    );

    combineLatest([
      projectId$,
      this.refresh$.pipe(startWith(void 0))
    ])
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.errors.set([]);
          this.accessDenied.set(false);
        }),
        switchMap(([projectId]) => {
          if (!projectId) {
            this.loading.set(false);
            return of(null);
          }
          return forkJoin({
            subscriptions: this.subscriptionsApi.list(projectId),
            telegrams: this.subscriptionsApi.listTelegramConnections(projectId)
          }).pipe(
            tap(({subscriptions, telegrams}) => {
              this.subscriptions.set(subscriptions);
              const mapValue = telegrams.reduce((acc, connection) => {
                acc[connection.id] = connection;
                return acc;
              }, {} as Record<string, TelegramConnectionResDto>);
              this.telegramMap.set(mapValue);
            }),
            catchError(error => {
              this.handleError(error);
              return of(null);
            }),
            finalize(() => this.loading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  refresh(): void {
    this.refresh$.next();
  }

  openMenu(event: Event, subscription: SubscriptionResDto): void {
    if (this.accessDenied()) {
      return;
    }
    this.selectedSubscription = subscription;
    this.menuItems = this.buildMenuItems(subscription);
    this.menu?.toggle(event);
  }

  buildMenuItems(subscription: SubscriptionResDto): MenuItem[] {
    return [
      {
        label: 'Edit',
        icon: 'pi pi-pencil',
        command: () => this.goToEdit(subscription)
      },
      {
        label: 'Runs history',
        icon: 'pi pi-clock',
        command: () => this.goToRuns(subscription)
      },
      {separator: true},
      {
        label: 'Run now',
        icon: 'pi pi-play',
        command: () => this.runNow(subscription)
      },
      {
        label: 'Test',
        icon: 'pi pi-check-circle',
        command: () => this.testSubscription(subscription)
      },
      {
        label: subscription.isEnabled ? 'Disable' : 'Enable',
        icon: subscription.isEnabled ? 'pi pi-ban' : 'pi pi-check',
        command: () => this.toggleSubscription(subscription)
      },
      {separator: true},
      {
        label: 'Delete',
        icon: 'pi pi-trash',
        command: () => this.confirmDelete(subscription)
      }
    ];
  }

  getScheduleSummary(subscription: SubscriptionResDto): string {
    return scheduleSummary(subscription);
  }

  getStatusLabel(status: number | null): string {
    return getRunStatusLabel(status);
  }

  getStatusSeverity(status: number | null): 'success' | 'danger' | 'warning' | 'info' {
    return getRunStatusSeverity(status);
  }

  getTelegramLabel(subscription: SubscriptionResDto): string {
    const connection = this.telegramMap()[subscription.telegramConnectionId];
    return connection ? connection.chatId : '—';
  }

  isTelegramDisconnected(subscription: SubscriptionResDto): boolean {
    const connection = this.telegramMap()[subscription.telegramConnectionId];
    return Boolean(connection && !connection.isConnected);
  }

  goToEdit(subscription: SubscriptionResDto): void {
    this.router.navigate(['/projects', subscription.projectId, 'subscriptions', subscription.id, 'edit']);
  }

  goToRuns(subscription: SubscriptionResDto): void {
    this.router.navigate(['/projects', subscription.projectId, 'subscriptions', subscription.id, 'runs']);
  }

  toggleSubscription(subscription: SubscriptionResDto): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    const request$ = subscription.isEnabled
      ? this.subscriptionsApi.disable(projectId, subscription.id)
      : this.subscriptionsApi.enable(projectId, subscription.id);

    request$
      .pipe(
        tap(() => {
          this.messageService.add({
            severity: 'success',
            summary: subscription.isEnabled ? 'Disabled' : 'Enabled',
            detail: subscription.isEnabled
              ? 'Subscription disabled successfully.'
              : 'Subscription enabled successfully.'
          });
          this.refresh();
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  runNow(subscription: SubscriptionResDto): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.subscriptionsApi
      .runNow(projectId, subscription.id)
      .pipe(
        tap(result => {
          this.messageService.add({
            severity: result.status === 1 ? 'success' : 'warn',
            summary: 'Run triggered',
            detail: `Run completed with status: ${getRunStatusLabel(result.status)}.`
          });
          this.refresh();
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  testSubscription(subscription: SubscriptionResDto): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.subscriptionsApi
      .test(projectId, subscription.id)
      .pipe(
        tap(result => {
          this.messageService.add({
            severity: result.status === 1 ? 'success' : 'warn',
            summary: 'Test completed',
            detail: `Test finished with status: ${getRunStatusLabel(result.status)}.`
          });
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  confirmDelete(subscription: SubscriptionResDto): void {
    this.confirmationService.confirm({
      header: 'Delete subscription?',
      message: 'This subscription will be permanently removed. Scheduled executions will stop immediately.',
      icon: 'pi pi-info-circle',
      rejectLabel: 'Cancel',
      acceptLabel: 'Delete',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.deleteSubscription(subscription)
    });
  }

  deleteSubscription(subscription: SubscriptionResDto): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.subscriptionsApi
      .delete(projectId, subscription.id)
      .pipe(
        tap(() => {
          this.subscriptions.update(items => items.filter(item => item.id !== subscription.id));
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: 'Subscription deleted successfully.'
          });
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  private handleError(error: unknown): void {
    const parsed = parseBackendErrors(error);
    const message = getPrimaryErrorMessage(parsed) || 'Something went wrong. Please try again.';
    this.errors.set(parsed.map(item => item.message || item.error));

    if (parsed.some(item => item.errorCode === 107)) {
      this.accessDenied.set(true);
    }

    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message
    });
  }
}
