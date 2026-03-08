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
import {Subscription, take, tap} from 'rxjs';
import {FormsModule} from '@angular/forms';
import {SignalrService} from '@shared/service/signalr.service';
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
import {safeParsePayloadJson} from '@api/chat/utils/safe-payload-json.util';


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
  private subscription = new Subscription();
  private shouldScrollToBottom = false;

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
        tap((isConnected: boolean) => {
          if (isConnected) {
            this.subOnNewMessage()
            this.subOnUpdateMessage()
            this.subOnPartAdded()
          }
        })
      )
      .subscribe()
  }

  subOnNewMessage(): void {
    this.signalrService.onNewMessage$()
      .pipe(
        tap((res: MessageRes) => {
          console.log('onNewMessage$ => ', res)
          this.normalizeMessageParts(res);
          this.messages.update((prev: PaginationRes<MessageRes>) => {
            let data = JSON.parse(JSON.stringify(prev));
            data.items.push(res);
            data.total++;
            return data;
          })
          setTimeout(() => {
            this.scrollToBottom();
          }, 10)
        })
      )
      .subscribe()
  }

  subOnUpdateMessage() {
    this.signalrService.onUpdateMessage$()
      .pipe(
        tap((res: MessageRes) => {
          console.log('onUpdateMessage$ => ', res)
          if (res.errorMessage) {
            this.notificationService.showError(res.errorMessage)
          }
          this.normalizeMessageParts(res);
          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms => ms.id === res.id ? res : ms)
          }));
          setTimeout(() => {
            this.scrollToBottom();
          }, 10)
        })
      )
      .subscribe()
  }

  subOnPartAdded() {
    this.signalrService.onPartAdded$()
      .pipe(
        tap((res: MessagePartRes) => {
          console.log('onUpdateMessage$ => ', res)
          if (res.type === MessagePartType.Error) {
            this.notificationService.showError(res.payloadJson as unknown as string)
          }

          res.payloadJson = safeParsePayloadJson(res.payloadJson) as never;

          this.messages.update(prev => ({
            ...prev,
            items: prev.items.map(ms => {
              const isParentByMessageId = ms.id === res.messageId;
              const isParentByLegacyId = ms.id === res.id;

              if (isParentByMessageId || isParentByLegacyId) {
                console.log('payloadJson => ', res.payloadJson)
                if (!ms.parts) {
                  ms.parts = [];
                }
                ms.parts.push(res)
              }
              return ms;
            })
          }));

          setTimeout(() => {
            this.scrollToBottom();
          }, 10)
        })
      )
      .subscribe()
  }

  getMessages() {
    this.chatService.getMessages(this.chatId, this.pagination)
      .pipe(
        take(1),
        tap((res: PaginationRes<MessageRes>) => {
          res.items = res.items.reverse();
          // res.items.forEach((msg: MessageRes) => {
          // });
          if (this.pagination.page === 1) {
            this.messages.set(res)
            setTimeout(() => {
              this.scrollToBottom(false);
            }, 10)
          } else {
            this.messages.update((prev: PaginationRes<MessageRes>) => {
              const data = prev;
              data.page = res.page;
              data.limit = res.limit;
              data.total = res.total;
              data.items.push(...res.items);
              return data;
            })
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
    this.subscription.unsubscribe();
  }

  sendMessage(): void {
    this.signalrService.sendMessage(this.chatId, this.newMessage)
  }

  copy(text: string) {
    navigator.clipboard.writeText(text)
    this.notificationService.showSuccess('');
  }

  getAiAnswer(aiAnswer: string) {
    return JSON.parse(aiAnswer ? aiAnswer : '{}');
  }

  private normalizeMessageParts(message: MessageRes): void {
    message.parts = message.parts?.map(part => ({
      ...part,
      payloadJson: safeParsePayloadJson(part.payloadJson) as never,
    }));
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

  onBoardSuccess(event: {boardId: string; boardName: string}): void {
    this.showBoardDialog.set(false);
  }

  private scrollToBottom(smooth: boolean = true): void {
    try {
      const container = this.messagesList.nativeElement;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    } catch (err) {
      // console.error('Error scrolling to bottom:', err);
    }
  }
}
