import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { AppConfigService } from '@shared/service/app-config.service';
import { AuthService } from '@api/auth/auth.service';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { MessageRes } from '@api/chat/models/message.res';
import {MessagePartRes} from '@api/chat/models/message-part.res';

const SIGNALR_HUBS = {
  CHAT: '/hubs/chat'
} as const;

const SIGNALR_EVENTS = {
  // Server -> Client events
  NEW_MESSAGE: 'newMessage',
  UPDATE_MESSAGE: 'updateMessage',
  STEP_UPDATED: 'stepUpdated',
  STEP_COMPLETED: 'stepCompleted',
  TABLE_PREVIEW: 'tablePreview',
  PART_ADDED: 'messagePartAdded',
  PART_UPDATED: 'messagePartUpdated',
  CHAT_RENAMED: 'chatRenamed',

  // Client -> Server methods
  JOIN_CHAT_GROUP: 'JoinChatGroup',
  SEND_MESSAGE: 'SendMessage',
  LEAVE_CHAT_GROUP: 'LeaveChatGroup'
} as const;

export interface MessageStepCompletedEvent {
  messageId: string;
  stepId?: string;
  order?: number;
  type?: string;
  title?: string;
  description?: string;
  status?: string;
  startedAt?: string | null;
  completedAt?: string | null;
  step?: {
    id?: string;
    order?: number;
    type?: string;
    title?: string;
    description?: string;
    status?: string;
    startedAt?: string | null;
    completedAt?: string | null;
  };
}

/**
 * Чат переименован сервером: имя генерируется по первому вопросу пользователя
 * уже после того, как список чатов загружен.
 */
export interface ChatRenamedEvent {
  chatId: string;
  name: string;
}

export interface MessageStepUpdatedEvent {
  messageId: string;
  step: {
    id?: string;
    order?: number;
    type?: string;
    title?: string;
    description?: string;
    status?: string;
    startedAt?: string | null;
    completedAt?: string | null;
    detail?: string | null;
    error?: string | null;
  };
}


@Injectable({
  providedIn: 'root'
})
export class SignalrService {

  private hubConnection!: signalR.HubConnection;
  private currentChatId: string | null = null;
  private connected = new BehaviorSubject<boolean>(false);
  private newMessage$ = new Subject<MessageRes>();
  private updateMessage$ = new Subject<MessageRes>();
  private stepUpdated$ = new Subject<MessageStepUpdatedEvent>();
  private stepCompleted$ = new Subject<MessageStepCompletedEvent>();
  private tablePreview$ = new Subject<MessageRes>();
  private partAdded$ = new Subject<MessagePartRes>();
  private partUpdated$ = new Subject<MessagePartRes>();
  private chatRenamed$ = new Subject<ChatRenamedEvent>();

  constructor(
    private appConfig: AppConfigService,
    private authService: AuthService,
  ) {
  }

  private get connectionUrl(): string {
    return this.appConfig.baseUrl + SIGNALR_HUBS.CHAT;
  }

  isConnected$(): Observable<boolean> {
    return this.connected.asObservable();
  }

  public startConnection(chatId: string): void {
    this.currentChatId = chatId;

    if (this.hubConnection) {
      this.switchChatGroup(chatId);
      return;
    }

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.connectionUrl, {
        accessTokenFactory: () => this.authService.getToken() ?? '',
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection
      .start()
      .then(() => {
        console.log('SignalR connected successfully');
        return this.hubConnection.invoke(SIGNALR_EVENTS.JOIN_CHAT_GROUP, chatId);
      })
      .then(() => {
        this.connected.next(true);
        this.subscribeToEvents();
      })
      .catch(err => {
        console.error('SignalR connection error:', err);
        this.connected.next(false);
      });

    // Handle reconnection
    this.hubConnection.onreconnected(() => {
      console.log('SignalR reconnected');
      this.connected.next(true);
      if (this.currentChatId) {
        this.hubConnection.invoke(SIGNALR_EVENTS.JOIN_CHAT_GROUP, this.currentChatId)
          .catch(err => console.error('Error rejoining chat group:', err));
      }
    });

    this.hubConnection.onreconnecting(() => {
      console.log('SignalR reconnecting...');
      this.connected.next(false);
    });

    this.hubConnection.onclose(() => {
      console.log('SignalR connection closed');
      this.connected.next(false);
    });
  }

  private subscribeToEvents(): void {
    this.subOnReceiveMessage();
    this.subOnUpdateMessage();
    this.subOnMessagePartAdded();
    this.subOnMessagePartUpdated();
    this.subOnStepUpdated();
    this.subOnStepCompleted();
    this.subOnTablePreview();
    this.subOnChatRenamed();
  }

  private subOnReceiveMessage(): void {
    this.hubConnection.on(SIGNALR_EVENTS.NEW_MESSAGE, (res: MessageRes) => {
      this.newMessage$.next(res);
    });
  }

  private subOnUpdateMessage(): void {
    this.hubConnection.on(SIGNALR_EVENTS.UPDATE_MESSAGE, (res: MessageRes) => {
      this.updateMessage$.next(res);
    });
  }

  private subOnStepUpdated(): void {
    this.hubConnection.on(SIGNALR_EVENTS.STEP_UPDATED, (res: MessageStepUpdatedEvent) => {
      console.log('stepUpdated => ', res);
      this.stepUpdated$.next(res);
    });
  }

  private subOnStepCompleted(): void {
    this.hubConnection.on(SIGNALR_EVENTS.STEP_COMPLETED, (res: MessageStepCompletedEvent) => {
      console.log('stepCompleted => ', res);
      this.stepCompleted$.next(res);
    });
  }

  private subOnTablePreview(): void {
    this.hubConnection.on(SIGNALR_EVENTS.TABLE_PREVIEW, (res: MessageRes) => {
      this.tablePreview$.next(res);
    });
  }

  private subOnMessagePartAdded(): void {
    this.hubConnection.on(SIGNALR_EVENTS.PART_ADDED, (res: MessagePartRes) => {
      this.partAdded$.next(res);
    });
  }

  private subOnMessagePartUpdated(): void {
    this.hubConnection.on(SIGNALR_EVENTS.PART_UPDATED, (res: MessagePartRes) => {
      this.partUpdated$.next(res);
    });
  }

  private subOnChatRenamed(): void {
    this.hubConnection.on(SIGNALR_EVENTS.CHAT_RENAMED, (res: ChatRenamedEvent) => {
      this.chatRenamed$.next(res);
    });
  }

  onChatRenamed$(): Observable<ChatRenamedEvent> {
    return this.chatRenamed$.asObservable();
  }

  onNewMessage$(): Observable<MessageRes> {
    return this.newMessage$.asObservable();
  }

  onUpdateMessage$(): Observable<MessageRes> {
    return this.updateMessage$.asObservable();
  }

  onStepCompleted$(): Observable<MessageStepCompletedEvent> {
    return this.stepCompleted$.asObservable();
  }

  onStepUpdated$(): Observable<MessageStepUpdatedEvent> {
    return this.stepUpdated$.asObservable();
  }

  onTablePreview$(): Observable<MessageRes> {
    return this.tablePreview$.asObservable();
  }

  onPartAdded$(): Observable<MessagePartRes> {
    return this.partAdded$.asObservable();
  }

  onPartUpdated$(): Observable<MessagePartRes> {
    return this.partUpdated$.asObservable();
  }

  public sendMessage(chatId: string, message: string): void {
    if (!this.hubConnection) {
      console.error('SignalR connection not established');
      return;
    }

    this.hubConnection
      .invoke(SIGNALR_EVENTS.SEND_MESSAGE, chatId, message)
      .then(() => console.log('Message sent successfully'))
      .catch(err => console.error('Error sending message:', err));
  }

  public disconnect(): void {
    if (this.hubConnection) {
      this.hubConnection.stop()
        .then(() => console.log('SignalR disconnected'))
        .catch(err => console.error('Error disconnecting SignalR:', err));
    }
  }

  public switchChatGroup(chatId: string): void {
    const previousChatId = this.currentChatId;
    this.currentChatId = chatId;

    if (!this.hubConnection || this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    const leavePromise = previousChatId && previousChatId !== chatId
      ? this.hubConnection.invoke(SIGNALR_EVENTS.LEAVE_CHAT_GROUP, previousChatId)
      : Promise.resolve();

    leavePromise
      .catch(err => console.error('Error leaving chat group:', err))
      .finally(() => {
        this.hubConnection.invoke(SIGNALR_EVENTS.JOIN_CHAT_GROUP, chatId)
          .catch(err => console.error('Error joining chat group:', err));
      });
  }
}
