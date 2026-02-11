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
import {SignalrService} from '@shared/service/signalr.service';
import {DatePipe, NgForOf, NgIf} from '@angular/common';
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
import {ClarificationPromptComponent} from '../components/clarification-prompt/clarification-prompt.component';
import {PreflightWarningsComponent} from '../components/preflight-warnings/preflight-warnings.component';
import {SuggestionsComponent} from '../components/suggestions/suggestions.component';
import {EdgeCaseNotesComponent} from '../components/edge-case-notes/edge-case-notes.component';
import {
  ClarificationNeededEvent,
  EdgeCaseDetectedEvent,
  PreflightBlockedEvent,
  PreflightWarningEvent,
  UpdateStatusEvent,
} from '@api/chat/models/agent-events';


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
    ClarificationPromptComponent,
    PreflightWarningsComponent,
    SuggestionsComponent,
    EdgeCaseNotesComponent,
  ],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatComponent implements OnDestroy, AfterViewChecked, OnInit {
  @ViewChild('messagesList') messagesList!: ElementRef;

  newMessage = '';
  chatId: string;
  projectId: string = '';
  orgId: string = '';
  pagination = new PaginationParams();
  messages: WritableSignal<PaginationRes<MessageRes>> = signal(new PaginationRes<MessageRes>)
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
  actionStatus = signal('');
  leavingActionStatus = signal('');
  private destroy$ = new Subject<void>();
  private shouldScrollToBottom = false;
  private subscribed = false;
  private actionStatusTimer?: ReturnType<typeof setTimeout>;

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

    const statuses = ['Typing', 'Apple.', 'Banana..'];
    let statusIndex = 0;
    setInterval(() => {
      this.updateActionStatus(statuses[statusIndex]);
      statusIndex = (statusIndex + 1) % statuses.length;
    }, 1500);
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
          if (isConnected && !this.subscribed) {
            this.subscribed = true;
            this.subOnNewMessage();
            this.subOnUpdateMessage();
            this.subOnPartAdded();
            this.subOnClarificationNeeded();
            this.subOnPreflightWarning();
            this.subOnPreflightBlocked();
            this.subOnEdgeCaseDetected();
            this.subOnUpdateStatus();
          }
        })
      )
      .subscribe()
  }

  subOnNewMessage(): void {
    this.signalrService.onNewMessage$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: MessageRes) => {
          console.log('onNewMessage$ => ', res)
          res.parts?.map(i => i.payloadJson = JSON.parse(i.payloadJson as unknown as string))
          this.messages.update((prev: PaginationRes<MessageRes>) => ({
            ...prev,
            items: [...prev.items, res],
            total: prev.total + 1,
          }))
          setTimeout(() => this.scrollToBottom(), 10)
        })
      )
      .subscribe()
  }

  subOnUpdateMessage() {
    this.signalrService.onUpdateMessage$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: MessageRes) => {
          console.log('onUpdateMessage$ => ', res)
          if (res.errorMessage) {
            this.notificationService.showError(res.errorMessage)
          }
          res.parts?.map(i => i.payloadJson = JSON.parse(i.payloadJson as unknown as string))
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms => ms.id === res.id ? res : ms)
          }));

          setTimeout(() => this.scrollToBottom(), 10)
        })
      )
      .subscribe()
  }

  subOnPartAdded() {
    this.signalrService.onPartAdded$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: MessagePartRes) => {
          console.log('onPartAdded$ => ', res)
          if (res.type === MessagePartType.Error) {
            this.notificationService.showError(res.payloadJson as unknown as string)
          }
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms => {
              if (ms.id === res.id) {
                res.payloadJson = JSON.parse(res.payloadJson as unknown as string);
                return {...ms, parts: [...(ms.parts ?? []), res]};
              }
              return ms;
            })
          }));
          setTimeout(() => this.scrollToBottom(), 10)
        })
      )
      .subscribe()
  }

  subOnClarificationNeeded(): void {
    this.signalrService.onClarificationNeeded$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: ClarificationNeededEvent) => {
          console.log('clarificationNeeded => ', res);
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms =>
              ms.id === res.messageId
                ? {...ms, needsClarification: true, clarificationQuestions: res.questions}
                : ms
            )
          }));
          setTimeout(() => this.scrollToBottom(), 10);
        })
      )
      .subscribe();
  }

  subOnPreflightWarning(): void {
    this.signalrService.onPreflightWarning$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: PreflightWarningEvent) => {
          console.log('preflightWarning => ', res);
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms =>
              ms.id === res.messageId
                ? {
                  ...ms,
                  warnings: [...(ms.warnings ?? []), ...res.warnings],
                  suggestions: [...(ms.suggestions ?? []), ...res.suggestions],
                }
                : ms
            )
          }));
          setTimeout(() => this.scrollToBottom(), 10);
        })
      )
      .subscribe();
  }

  subOnPreflightBlocked(): void {
    this.signalrService.onPreflightBlocked$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: PreflightBlockedEvent) => {
          console.log('preflightBlocked => ', res);
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms =>
              ms.id === res.messageId
                ? {
                  ...ms,
                  status: MessageStatusEnum.Failed,
                  errorMessage: res.reason,
                  warnings: res.blockers,
                }
                : ms
            )
          }));
          setTimeout(() => this.scrollToBottom(), 10);
        })
      )
      .subscribe();
  }

  subOnEdgeCaseDetected(): void {
    this.signalrService.onEdgeCaseDetected$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: EdgeCaseDetectedEvent) => {
          console.log('edgeCaseDetected => ', res);
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms =>
              ms.id === res.messageId
                ? {...ms, edgeCaseNotes: [...(ms.edgeCaseNotes ?? []), res.note]}
                : ms
            )
          }));
          setTimeout(() => this.scrollToBottom(), 10);
        })
      )
      .subscribe();
  }

  subOnUpdateStatus(): void {
    this.signalrService.onUpdateStatus$()
      .pipe(
        takeUntil(this.destroy$),
        tap((res: UpdateStatusEvent) => {
          this.updateActionStatus(res.detail || res.status);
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
            this.messages.set(res)
            setTimeout(() => this.scrollToBottom(false), 10)
          } else {
            this.messages.update((prev: PaginationRes<MessageRes>) => ({
              ...prev,
              page: res.page,
              limit: res.limit,
              total: res.total,
              items: [...prev.items, ...res.items],
            }))
          }
        })
      )
      .subscribe()
  }

  initConnection() {
    this.signalrService.startConnection(this.chatId)
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom(false);
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    if (this.actionStatusTimer) {
      clearTimeout(this.actionStatusTimer);
    }
    this.destroy$.next();
    this.destroy$.complete();
    this.signalrService.disconnect();
  }

  sendMessage(): void {
    const text = this.newMessage.trim();
    if (!text) return;
    this.signalrService.sendMessage(this.chatId, text);
    this.newMessage = '';
  }

  onClarificationReply(reply: string, message: MessageRes): void {
    this.messages.update(prev => ({
      ...prev,
      items: prev.items.map(ms =>
        ms.id === message.id
          ? {...ms, needsClarification: false, clarificationQuestions: undefined}
          : ms
      )
    }));
    this.signalrService.sendMessage(this.chatId, reply);
  }

  onSuggestionClick(suggestion: string): void {
    this.signalrService.sendMessage(this.chatId, suggestion);
  }

  copy(text: string) {
    navigator.clipboard.writeText(text)
    this.notificationService.showSuccess('');
  }

  getAiAnswer(aiAnswer: string) {
    return JSON.parse(aiAnswer ? aiAnswer : '{}');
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

  sendToBoard($event: WidgetActionRes): void {
    if (!$event.messageId || !this.orgId) {
      return;
    }
    const resultKind: 'table' | 'chart' = 'spec' in $event.data ? 'chart' : 'table';
    this.boardMessageId.set($event.messageId);
    this.boardResultKind.set(resultKind);
    this.showBoardDialog.set(true);
  }

  onBoardSuccess(event: { boardId: string; boardName: string }): void {
    this.showBoardDialog.set(false);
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

  private scrollToBottom(smooth: boolean = true): void {
    try {
      const container = this.messagesList.nativeElement;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    } catch (err) {
      // scroll error ignored
    }
  }

  private updateActionStatus(nextStatus: string): void {
    const currentStatus = this.actionStatus();
    if (!nextStatus) {
      this.actionStatus.set('');
      this.leavingActionStatus.set('');
      return;
    }

    if (!currentStatus) {
      this.actionStatus.set(nextStatus);
      return;
    }

    if (currentStatus === nextStatus) {
      return;
    }

    this.leavingActionStatus.set(currentStatus);
    this.actionStatus.set(nextStatus);

    if (this.actionStatusTimer) {
      clearTimeout(this.actionStatusTimer);
    }

    this.actionStatusTimer = setTimeout(() => {
      this.leavingActionStatus.set('');
    }, 260);
  }
}
