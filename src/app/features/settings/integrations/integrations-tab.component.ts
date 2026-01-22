import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { catchError, EMPTY, finalize, Subject, switchMap, take, takeUntil, tap, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IntegrationsApiService } from '@api/integrations/integrations-api.service';
import { IntegrationConnectionResDto } from '@api/integrations/models/integration-connection.res.dto';
import { IntegrationProvider } from '@api/integrations/models/integration-provider.enum';
import { IntegrationConnectionStatus } from '@api/integrations/models/integration-connection-status.enum';
import { StartIntegrationConnectResDto } from '@api/integrations/models/start-integration-connect.res.dto';
import { UpdateIntegrationConnectionReqDto } from '@api/integrations/models/update-integration-connection.req.dto';
import { CustomError } from '@api/integrations/models/custom-error';
import { NotificationService } from '@shared/service/notification.service';
import {Tooltip} from 'primeng/tooltip';

@Component({
  selector: 'app-integrations-tab',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    TableModule,
    Tooltip
  ],
  templateUrl: './integrations-tab.component.html',
  styleUrl: './integrations-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IntegrationsTabComponent implements OnInit {
  private integrationsApi = inject(IntegrationsApiService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);

  projectId = '';

  connections = signal<IntegrationConnectionResDto[]>([]);
  isLoading = signal(false);
  actionErrors = signal<string[]>([]);

  isConnecting = signal(false);
  connectErrors = signal<string[]>([]);
  connectDialogVisible = signal(false);
  connectSession = signal<StartIntegrationConnectResDto | null>(null);

  renameDialogVisible = signal(false);
  renameErrors = signal<string[]>([]);
  isRenaming = signal(false);
  selectedConnection = signal<IntegrationConnectionResDto | null>(null);

  actionLoadingIds = signal<Set<string>>(new Set());

  renameForm = this.formBuilder.group({
    displayName: ['', [Validators.required, Validators.maxLength(120)]]
  });

  telegramBotLink = computed(() => {
    const session = this.connectSession();
    if (!session?.botUsername) {
      return null;
    }
    const normalized = session.botUsername.startsWith('@')
      ? session.botUsername.slice(1)
      : session.botUsername;
    return `https://t.me/${normalized}`;
  });

  private pollingStop$ = new Subject<void>();

  ngOnInit(): void {
    this.projectId =
      this.route.snapshot.paramMap.get('projectId') ||
      this.route.snapshot.queryParamMap.get('projectId') ||
      '';

    if (this.projectId) {
      this.loadConnections();
    }
  }

  loadConnections(): void {
    if (!this.projectId) {
      return;
    }

    this.isLoading.set(true);
    this.actionErrors.set([]);

    this.integrationsApi
      .listConnections(this.projectId)
      .pipe(
        tap((connections) => this.connections.set(connections)),
        finalize(() => this.isLoading.set(false)),
        catchError((error) => {
          this.actionErrors.set(this.extractErrorMessages(error));
          return EMPTY;
        })
      )
      .subscribe();
  }

  startTelegramConnect(): void {
    if (!this.projectId) {
      this.notificationService.showError('Select a project to connect integrations.');
      return;
    }

    this.isConnecting.set(true);
    this.connectErrors.set([]);
    this.actionErrors.set([]);

    this.integrationsApi
      .startTelegramConnect(this.projectId)
      .pipe(
        tap((session) => {
          this.connectSession.set(session);
          this.connectDialogVisible.set(true);
          this.startPolling(session);
        }),
        finalize(() => this.isConnecting.set(false)),
        catchError((error) => {
          const messages = this.extractErrorMessages(error);
          this.connectErrors.set(messages);
          this.actionErrors.set(messages);
          return EMPTY;
        })
      )
      .subscribe();
  }

  setConnectDialogVisible(isVisible: boolean): void {
    this.connectDialogVisible.set(isVisible);
    if (!isVisible) {
      this.stopPolling();
      this.connectSession.set(null);
      this.connectErrors.set([]);
    }
  }

  copyConnectCode(): void {
    const session = this.connectSession();
    if (!session?.code) {
      return;
    }

    navigator.clipboard
      .writeText(`/start ${session.code}`)
      .then(() => this.notificationService.showSuccess('Code copied'))
      .catch(() => this.notificationService.showError('Unable to copy code'));
  }

  openTelegramBot(): void {
    const link = this.telegramBotLink();
    if (!link) {
      return;
    }
    window.open(link, '_blank');
  }

  testConnection(connection: IntegrationConnectionResDto): void {
    if (!this.projectId || this.isActionDisabled(connection)) {
      return;
    }

    this.setActionLoading(connection.id, true);

    this.integrationsApi
      .testConnection(this.projectId, connection.id)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Test message sent');
          this.loadConnections();
        }),
        finalize(() => this.setActionLoading(connection.id, false)),
        catchError((error) => {
          this.actionErrors.set(this.extractErrorMessages(error));
          return EMPTY;
        })
      )
      .subscribe();
  }

  openRenameDialog(connection: IntegrationConnectionResDto): void {
    this.selectedConnection.set(connection);
    this.renameErrors.set([]);
    this.renameForm.reset({ displayName: connection.displayName });
    this.renameDialogVisible.set(true);
  }

  setRenameDialogVisible(isVisible: boolean): void {
    this.renameDialogVisible.set(isVisible);
  }

  saveRename(): void {
    const connection = this.selectedConnection();
    if (!connection) {
      return;
    }

    this.renameErrors.set([]);
    if (this.renameForm.invalid) {
      this.renameForm.markAllAsTouched();
      return;
    }

    const payload = new UpdateIntegrationConnectionReqDto();
    payload.displayName = this.renameForm.value.displayName?.trim() || '';

    this.isRenaming.set(true);
    this.setActionLoading(connection.id, true);

    this.integrationsApi
      .updateConnection(this.projectId, connection.id, payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Integration renamed');
          this.renameDialogVisible.set(false);
          this.loadConnections();
        }),
        finalize(() => {
          this.isRenaming.set(false);
          this.setActionLoading(connection.id, false);
        }),
        catchError((error) => {
          this.renameErrors.set(this.extractErrorMessages(error));
          return EMPTY;
        })
      )
      .subscribe();
  }

  toggleConnection(connection: IntegrationConnectionResDto): void {
    if (!this.projectId || this.isActionDisabled(connection)) {
      return;
    }

    const payload = new UpdateIntegrationConnectionReqDto();
    payload.isEnabled = connection.status === IntegrationConnectionStatus.Disabled;

    this.setActionLoading(connection.id, true);

    this.integrationsApi
      .updateConnection(this.projectId, connection.id, payload)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Integration updated');
          this.loadConnections();
        }),
        finalize(() => this.setActionLoading(connection.id, false)),
        catchError((error) => {
          this.actionErrors.set(this.extractErrorMessages(error));
          return EMPTY;
        })
      )
      .subscribe();
  }

  disconnect(connection: IntegrationConnectionResDto): void {
    if (!this.projectId || this.isActionDisabled(connection)) {
      return;
    }

    this.setActionLoading(connection.id, true);

    this.integrationsApi
      .disconnectConnection(this.projectId, connection.id)
      .pipe(
        take(1),
        tap(() => {
          this.notificationService.showSuccess('Integration disconnected');
          this.loadConnections();
        }),
        finalize(() => this.setActionLoading(connection.id, false)),
        catchError((error) => {
          this.actionErrors.set(this.extractErrorMessages(error));
          return EMPTY;
        })
      )
      .subscribe();
  }

  isActionDisabled(connection: IntegrationConnectionResDto): boolean {
    return (
      connection.status === IntegrationConnectionStatus.PendingTest ||
      this.actionLoadingIds().has(connection.id)
    );
  }

  statusLabel(status: IntegrationConnectionStatus): string {
    switch (status) {
      case IntegrationConnectionStatus.WaitingForUser:
        return 'Waiting for user';
      case IntegrationConnectionStatus.PendingTest:
        return 'Pending test';
      case IntegrationConnectionStatus.Connected:
        return 'Connected';
      case IntegrationConnectionStatus.TestFailed:
        return 'Test failed';
      case IntegrationConnectionStatus.Disabled:
        return 'Disabled';
      default:
        return 'Unknown';
    }
  }

  statusClass(status: IntegrationConnectionStatus): string {
    switch (status) {
      case IntegrationConnectionStatus.WaitingForUser:
        return 'bg-[color:var(--p-orange-50)] text-[color:var(--p-orange-700)]';
      case IntegrationConnectionStatus.PendingTest:
        return 'bg-[color:var(--p-primary-50)] text-[color:var(--p-primary-700)]';
      case IntegrationConnectionStatus.Connected:
        return 'bg-[color:var(--p-green-50)] text-[color:var(--p-green-700)]';
      case IntegrationConnectionStatus.TestFailed:
        return 'bg-[color:var(--p-red-50)] text-[color:var(--p-red-700)]';
      case IntegrationConnectionStatus.Disabled:
        return 'bg-[color:var(--p-surface-100)] text-[color:var(--p-text-muted-color)]';
      default:
        return 'bg-[color:var(--p-surface-100)] text-[color:var(--p-text-muted-color)]';
    }
  }

  providerLabel(provider: IntegrationProvider): string {
    switch (provider) {
      case IntegrationProvider.Telegram:
        return 'Telegram';
      case IntegrationProvider.Slack:
        return 'Slack';
      case IntegrationProvider.Teams:
        return 'Microsoft Teams';
      default:
        return 'Integration';
    }
  }

  isPendingTest(status: IntegrationConnectionStatus): boolean {
    return status === IntegrationConnectionStatus.PendingTest;
  }

  enableLabel(connection: IntegrationConnectionResDto): string {
    return connection.status === IntegrationConnectionStatus.Disabled ? 'Enable' : 'Disable';
  }

  showTestFailedError(connection: IntegrationConnectionResDto): string {
    if (connection.status !== IntegrationConnectionStatus.TestFailed) {
      return '-';
    }
    return connection.lastError || '-';
  }

  trackByConnectionId(_index: number, connection: IntegrationConnectionResDto): string {
    return connection.id;
  }

  private startPolling(session: StartIntegrationConnectResDto): void {
    if (!this.projectId) {
      return;
    }

    this.pollingStop$.next();
    const expiresAt = new Date(session.expiresAt).getTime();

    timer(0, 4000)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        takeUntil(this.pollingStop$),
        switchMap(() => this.integrationsApi.listConnections(this.projectId)),
        tap((connections) => {
          this.connections.set(connections);
          if (this.shouldStopPolling(connections, expiresAt)) {
            this.stopPolling();
            this.setConnectDialogVisible(false);
            this.loadConnections();
          }
        }),
        catchError((error) => {
          this.connectErrors.set(this.extractErrorMessages(error));
          return EMPTY;
        })
      )
      .subscribe();
  }

  private shouldStopPolling(
    connections: IntegrationConnectionResDto[],
    expiresAt: number
  ): boolean {
    if (Date.now() >= expiresAt) {
      return true;
    }

    const telegramConnection = connections.find(
      (connection) => connection.provider === IntegrationProvider.Telegram
    );

    if (!telegramConnection) {
      return false;
    }

    return (
      telegramConnection.status === IntegrationConnectionStatus.Connected ||
      telegramConnection.status === IntegrationConnectionStatus.TestFailed
    );
  }

  private stopPolling(): void {
    this.pollingStop$.next();
  }

  private setActionLoading(connectionId: string, isLoading: boolean): void {
    this.actionLoadingIds.update((current) => {
      const next = new Set(current);
      if (isLoading) {
        next.add(connectionId);
      } else {
        next.delete(connectionId);
      }
      return next;
    });
  }

  private extractErrorMessages(error: unknown): string[] {
    if (error instanceof HttpErrorResponse) {
      const payload = error.error;
      if (Array.isArray(payload)) {
        return (payload as CustomError[])
          .map((item) => item.message)
          .filter((message) => Boolean(message));
      }
    }

    return [];
  }
}
