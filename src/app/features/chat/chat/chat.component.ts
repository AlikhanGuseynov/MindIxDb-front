import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
  WritableSignal
} from '@angular/core';
import {Subject, take, takeUntil, tap} from 'rxjs';
import {FormsModule} from '@angular/forms';
import {SignalrService, StepStartedEvent, StepCompletedEvent, UpdateStatusEvent} from '@shared/service/signalr.service';
import {DatePipe, JsonPipe, NgForOf, NgIf} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {ChatService} from '@api/chat/chat.service';
import {PaginationParams} from '@shared/models/pagination.params';
import {PaginationRes} from '@shared/models/pagination.res';
import {MessageRes} from '@api/chat/models/message.res';
import {MessageStatusEnum} from '@shared/enums/message-status.enum';
import {NotificationService} from '@shared/service/notification.service';
import {ChatTableComponent} from '@shared/components/shared/chat-table/chat-table.component';
import {MessagePartRes} from '@api/chat/models/message-part.res';
import {MessagePartType} from '@api/chat/models/message-part.type';
import {ChatChartComponent} from '@shared/components/shared/chat-chart/chat-chart.component';
import {
  CreateSubscriptionDialogComponent
} from '@shared/components/shared/create-subscription-dialog/create-subscription-dialog.component';
import {ChatDraftService} from '@shared/service/chat-draft.service';
import {CurrentContextService} from '@shared/service/current-context.service';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {ProjectRes} from '@api/project/models/project.res';
import {WidgetActionParams} from '@shared/models/widget-action.params';
import {WidgetActionRes} from '@shared/models/widget-action.res';
import {SendToBoardDialogComponent} from '../../boards/components/send-to-board-dialog/send-to-board-dialog.component';

type StepState = 'running' | 'done' | 'error';

interface StepVm {
  stepId?: string;
  type?: string;
  title?: string;
  status: StepState;
  startedAt?: string;
  completedAt?: string;
}

interface WaitingForUserVm {
  botMessageId: string;
  relatedStepId?: string;
  questionText: string;
}

interface ActionProgress {
  detail: string;
  status: string;
}

@Component({
  selector: 'app-chat',
  imports: [
    FormsModule,
    ChatTableComponent,
    ChatChartComponent,
    CreateSubscriptionDialogComponent,
    SendToBoardDialogComponent,
    DatePipe,
    NgIf,
    NgForOf,
    JsonPipe,
  ],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatComponent implements OnDestroy, AfterViewChecked, OnInit {
  @ViewChild('messagesList') messagesList!: ElementRef;

  newMessage = '';
  chatId: string;
  projectId = '';
  orgId = '';
  pagination = new PaginationParams();
  messages: WritableSignal<PaginationRes<MessageRes>> = signal(new PaginationRes<MessageRes>());
  messageStatusEnum = MessageStatusEnum;
  messagePartType = MessagePartType;
  widgetActions: WidgetActionParams[] = [
    {
      icon: 'pi-th-large',
      action: 'board'
    },
    {
      icon: 'pi-sitemap',
      action: 'schedule'
    }
  ];
  showSubscriptionDialog = signal(false);
  selectedMessageId = signal('');
  selectedMessageName = signal('');
  showBoardDialog = signal(false);
  boardMessageId = signal('');
  boardResultKind = signal<'table' | 'chart'>('table');
  waitingForUser = signal<WaitingForUserVm | null>(null);
  sending = signal(false);
  loadingOlder = signal(false);
  stepsByBotMessageId = signal<Record<string, StepVm[]>>({});
  actionProgress = signal<ActionProgress | null>(null);

  private shouldScrollToBottom = false;
  private readonly destroy$ = new Subject<void>();
  private realtimeBound = false;

  constructor(
    private chatService: ChatService,
    private signalrService: SignalrService,
    private _router: ActivatedRoute,
    private notificationService: NotificationService,
    private chatDraftService: ChatDraftService,
    private contextService: CurrentContextService,
  ) {
    this.chatId = this._router.snapshot.params['chatId'];
    this.chatService.getChatById(this.chatId)
      .pipe(
        take(1),
        tap((chatInfo) => {
          this.projectId = chatInfo.projectId;
          this.orgId = chatInfo.organizationId;
          const orgContext = new OrganizationRes();
          orgContext.id = chatInfo.organizationId;
          const projectContext = new ProjectRes();
          projectContext.id = chatInfo.projectId;
          this.contextService.setOrganization(orgContext);
          this.contextService.setProject(projectContext);
        })
      )
      .subscribe();

    this.initConnection();
    this.checkConnection();
    this.getMessages();
  }

  ngOnInit(): void {
    const draft = this.chatDraftService.consumeDraft();
    if (draft) {
      this.newMessage = draft;
    }
  }

  checkConnection() {
    this.signalrService.isConnected$()
      .pipe(
        takeUntil(this.destroy$),
        tap((isConnected: boolean) => {
          if (isConnected && !this.realtimeBound) {
            this.bindRealtimeStreams();
            this.realtimeBound = true;
          }
        })
      )
      .subscribe();
  }

  private bindRealtimeStreams(): void {
    this.signalrService.onNewMessage$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: MessageRes) => {
          res.parts?.map(i => i.payloadJson = JSON.parse(i.payloadJson as unknown as string));
          this.messages.update((prev: PaginationRes<MessageRes>) => {
            const data = JSON.parse(JSON.stringify(prev));
            data.items.push(res);
            data.total++;
            return data;
          });
          this.tryUpdateWaitingState(res);
          setTimeout(() => {
            this.scrollToBottom();
          }, 10);
        })
      )
      .subscribe();

    this.signalrService.onUpdateMessage$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: MessageRes) => {
          if (res.errorMessage) {
            this.notificationService.showError(res.errorMessage);
          }
          res.parts?.map(i => i.payloadJson = JSON.parse(i.payloadJson as unknown as string));
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms => {
              if (ms.id !== res.id) return ms;
              const existingIds = new Set((ms.parts || []).map(p => p.id));
              const newParts = (res.parts || []).filter(p => !existingIds.has(p.id));
              return {
                ...ms,
                ...res,
                parts: [...(ms.parts || []), ...newParts]
              };
            })
          }));
          this.tryUpdateWaitingState(res);
          setTimeout(() => {
            this.scrollToBottom();
          }, 10);
        })
      )
      .subscribe();

    this.signalrService.onPartAdded$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: MessagePartRes) => {
          if (res.type === MessagePartType.Error) {
            this.notificationService.showError(res.payloadJson as unknown as string);
          }
          res.payloadJson = JSON.parse(res.payloadJson as unknown as string);
          this.ensureMessageExists(res.messageId);
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms => {
              if (ms.id === res.messageId) {
                ms = {...ms, parts: [...(ms.parts || []), res]};
                this.tryUpdateWaitingState(ms);
              }
              return ms;
            })
          }));

          setTimeout(() => {
            this.scrollToBottom();
          }, 10);
        })
      )
      .subscribe();

    this.signalrService.onStepStarted$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: StepStartedEvent) => {
          const step: StepVm = {
            stepId: res.stepId,
            type: res.type,
            title: res.type,
            status: 'running',
            startedAt: new Date().toISOString(),
          };
          this.patchStep(res.messageId, step);
        })
      )
      .subscribe();

    this.signalrService.onStepCompleted$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: StepCompletedEvent) => {
          const step: StepVm = {
            stepId: res.stepId,
            type: res.type,
            title: res.type,
            status: res.errorMessage ? 'error' : 'done',
            completedAt: new Date().toISOString(),
          };
          this.patchStep(res.messageId, step);
        })
      )
      .subscribe();

    this.signalrService.onUpdateStatus$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: UpdateStatusEvent) => {
          this.actionProgress.set({status: res.status, detail: res.detail});
          const statusParts = res.status.split(':');
          const stepType = statusParts[1] || statusParts[0];
          const detailMatch = res.detail?.match(/step\s+(s\d+)/);
          const stepId = detailMatch?.[1];
          if (stepId) {
            const step: StepVm = {
              stepId,
              type: stepType,
              title: stepType,
              status: 'running',
              startedAt: res.updatedAt,
            };
            this.patchStep(res.messageId, step);
          }
        })
      )
      .subscribe();
  }

  getMessages() {
    this.chatService.getMessages(this.chatId, this.pagination)
      .pipe(
        take(1),
        tap((res: PaginationRes<MessageRes>) => {
          res.items = res.items.reverse();

          if (this.pagination.page === 1) {
            this.messages.set(res);
            res.items.forEach(item => this.tryUpdateWaitingState(item));
            setTimeout(() => {
              this.scrollToBottom(false);
            }, 10);
          } else {
            const container = this.messagesList?.nativeElement;
            const oldHeight = container?.scrollHeight || 0;

            this.messages.update((prev: PaginationRes<MessageRes>) => ({
              ...prev,
              page: res.page,
              limit: res.limit,
              total: res.total,
              items: [...res.items, ...prev.items],
            }));

            setTimeout(() => {
              if (container) {
                const newHeight = container.scrollHeight;
                container.scrollTop = newHeight - oldHeight;
              }
            }, 10);
          }
        })
      )
      .subscribe();
  }

  loadOlderMessages(): void {
    if (this.loadingOlder()) {
      return;
    }

    const current = this.messages();
    if (current.items.length >= current.total && current.total > 0) {
      return;
    }

    this.loadingOlder.set(true);
    this.pagination.page += 1;
    this.getMessages();
    setTimeout(() => this.loadingOlder.set(false), 200);
  }

  initConnection() {
    this.signalrService.startConnection(this.chatId).catch(() => undefined);
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom(false);
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.signalrService.leaveChatGroup(this.chatId).catch(() => undefined);
    this.signalrService.disconnect().catch(() => undefined);
  }

  sendMessage(): void {
    const text = this.newMessage.trim();
    if (!text || this.sending()) {
      return;
    }

    this.sending.set(true);

    const waiting = this.waitingForUser();
    if (waiting) {
      this.notificationService.showError('Resume endpoint/method not found on frontend contract');
      this.sending.set(false);
      return;
    }

    this.signalrService.sendMessage(this.chatId, text)
      .then(() => {
        this.newMessage = '';
      })
      .finally(() => {
        setTimeout(() => this.sending.set(false), 300);
      });
  }

  copy(text: string) {
    navigator.clipboard.writeText(text);
    this.notificationService.showSuccess('');
  }

  scheduleToTelegram(message: MessageRes): void {
    if (!this.projectId) {
      return;
    }

    const defaultName = `Scheduled from chat – ${new Date(message.createdAt).toLocaleString()}`;

    this.selectedMessageId.set(message.id);
    this.selectedMessageName.set(defaultName);
    this.showSubscriptionDialog.set(true);
  }

  onSubscriptionCreated(): void {
    this.notificationService.showSuccess('Subscription created successfully');
    this.showSubscriptionDialog.set(false);
  }

  protected onActionClick($event: WidgetActionRes, message: MessageRes) {
    switch ($event.action) {
      case 'board':
        this.sendToBoard($event);
        break;
      case 'schedule':
        this.scheduleToTelegram(message);
        break;
    }
  }

  sendToBoard($event: WidgetActionRes): void {
    if (!$event.messageId || !this.orgId) {
      return;
    }
    const resultKind: 'table' | 'chart' = 'spec' in $event.data ? 'chart' : 'table';
    this.boardMessageId.set($event.messageId);
    this.boardResultKind.set(resultKind);
    this.showBoardDialog.set(true);
  }

  onBoardSuccess(): void {
    this.showBoardDialog.set(false);
  }

  getSteps(messageId: string): StepVm[] {
    return this.stepsByBotMessageId()[messageId] || [];
  }

  private ensureMessageExists(messageId: string): void {
    const exists = this.messages().items.some(ms => ms.id === messageId);
    if (!exists) {
      const placeholder: MessageRes = {
        id: messageId,
        senderId: '',
        question: '',
        createdAt: new Date().toISOString(),
        errorMessage: '',
        status: MessageStatusEnum.Answering,
        chatId: 0 as unknown as number,
        parts: [],
      };
      this.messages.update(prev => ({
        ...prev,
        items: [...prev.items, placeholder],
        total: prev.total + 1,
      }));
    }
  }

  private patchStep(messageId: string, step: StepVm): void {
    this.ensureMessageExists(messageId);
    this.stepsByBotMessageId.update(prev => {
      const steps = [...(prev[messageId] || [])];
      const idx = steps.findIndex(s => s.stepId && s.stepId === step.stepId);

      if (idx >= 0) {
        steps[idx] = {...steps[idx], ...step};
      } else {
        steps.push(step);
      }

      return {
        ...prev,
        [messageId]: steps
      };
    });
  }

  private tryUpdateWaitingState(message: MessageRes): void {
    if (message.status !== MessageStatusEnum.Answering) {
      if (this.waitingForUser()?.botMessageId === message.id) {
        this.waitingForUser.set(null);
      }
      return;
    }

    const lastTextPart = [...(message.parts || [])]
      .reverse()
      .find(part => part.type === MessagePartType.Text);

    const questionText = (lastTextPart?.payloadJson as { text?: string } | undefined)?.text || '';
    if (!questionText || !questionText.includes('?')) {
      return;
    }

    const relatedStepId = (lastTextPart?.payloadJson as { stepId?: string } | undefined)?.stepId;
    this.waitingForUser.set({
      botMessageId: message.id,
      relatedStepId,
      questionText,
    });
  }

  private scrollToBottom(smooth: boolean = true): void {
    try {
      const container = this.messagesList.nativeElement;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    } catch {
    }
  }
}
