import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { AppConfigService } from '@shared/service/app-config.service';
import { AuthService } from '@api/auth/auth.service';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { MessageRes } from '@api/chat/models/message.res';
import {MessagePartRes} from '@api/chat/models/message-part.res';

export interface StepStartedEvent {
  id: string;
  messageId: string;
  stepId: string;
  type: string;
  argsJson: string;
  outputJson: string | null;
}

export interface StepCompletedEvent {
  messageId: string;
  stepId: string;
  type: string;
  status: string;
  errorMessage?: string;
}

export interface UpdateStatusEvent {
  messageId: string;
  status: string;
  detail: string;
  updatedAt: string;
}

const SIGNALR_HUBS = {
  CHAT: '/hubs/chat'
} as const;

const SIGNALR_EVENTS = {
  NEW_MESSAGE: 'newMessage',
  UPDATE_MESSAGE: 'updateMessage',
  STEP_COMPLETED: 'stepCompleted',
  TABLE_PREVIEW: 'tablePreview',
  PART_ADDED: 'messagePartAdded',
  STEP_STARTED: 'stepStarted',
  UPDATE_STATUS: 'updateStatus',

  JOIN_CHAT_GROUP: 'JoinChatGroup',
  SEND_MESSAGE: 'SendMessage',
  LEAVE_CHAT_GROUP: 'LeaveChatGroup'
} as const;


@Injectable({
  providedIn: 'root'
})
export class SignalrService {

  private hubConnection: signalR.HubConnection | null = null;
  private connected = new BehaviorSubject<boolean>(false);
  private newMessage$ = new Subject<MessageRes>();
  private updateMessage$ = new Subject<MessageRes>();
  private stepCompleted$ = new Subject<StepCompletedEvent>();
  private tablePreview$ = new Subject<MessageRes>();
  private partAdded$ = new Subject<MessagePartRes>();
  private stepStarted$ = new Subject<StepStartedEvent>();
  private updateStatus$ = new Subject<UpdateStatusEvent>();
  private activeChatGroupId: string | null = null;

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

  public startConnection(chatId: string): Promise<void> {
    if (this.hubConnection) {
      if (this.activeChatGroupId === chatId) {
        return Promise.resolve();
      }

      return this.disconnect().then(() => this.startConnection(chatId));
    }

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.connectionUrl, {
        accessTokenFactory: () => this.authService.getToken() ?? '',
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection.onreconnected(() => {
      this.connected.next(true);
    });

    this.hubConnection.onreconnecting(() => {
      this.connected.next(false);
    });

    this.hubConnection.onclose(() => {
      this.connected.next(false);
    });

    return this.hubConnection
      .start()
      .then(() => this.hubConnection!.invoke(SIGNALR_EVENTS.JOIN_CHAT_GROUP, chatId))
      .then(() => {
        this.activeChatGroupId = chatId;
        this.connected.next(true);
        this.subscribeToEvents();
      })
      .catch(err => {
        this.connected.next(false);
        throw err;
      });
  }

  private subscribeToEvents(): void {
    this.subOnReceiveMessage();
    this.subOnUpdateMessage();
    this.subOnMessagePartAdded();
    this.subOnStepStarted();
    this.subOnStepCompleted();
    this.subOnTablePreview();
    this.subOnUpdateStatus();
  }

  private subOnReceiveMessage(): void {
    this.hubConnection?.on(SIGNALR_EVENTS.NEW_MESSAGE, (res: MessageRes) => {
      console.log('hubConnection => ')
      this.newMessage$.next(res);
    });
  }

  private subOnUpdateMessage(): void {
    this.hubConnection?.on(SIGNALR_EVENTS.UPDATE_MESSAGE, (res: MessageRes) => {
      console.log('updateMessage$ => ')
      this.updateMessage$.next(res);
    });
  }

  private subOnStepCompleted(): void {
    this.hubConnection?.on(SIGNALR_EVENTS.STEP_COMPLETED, (res: StepCompletedEvent) => {
      console.log('stepCompleted$ => ', res.stepId)
      this.stepCompleted$.next(res);
    });
  }

  private subOnStepStarted(): void {
    this.hubConnection?.on(SIGNALR_EVENTS.STEP_STARTED, (res: StepStartedEvent) => {
      console.log('stepStarted$ => ', res.stepId)
      this.stepStarted$.next(res);
    });
  }

  private subOnTablePreview(): void {
    this.hubConnection?.on(SIGNALR_EVENTS.TABLE_PREVIEW, (res: MessageRes) => {
      console.log('tablePreview$ => ')
      this.tablePreview$.next(res);
    });
  }

  private subOnMessagePartAdded(): void {
    this.hubConnection?.on(SIGNALR_EVENTS.PART_ADDED, (res: MessagePartRes) => {
      console.log('partAdded$ => ', res.stepId)
      this.partAdded$.next(res);
    });
  }

  private subOnUpdateStatus(): void {
    this.hubConnection?.on(SIGNALR_EVENTS.UPDATE_STATUS, (res: UpdateStatusEvent) => {
      console.log('updateStatus$ => ')
      this.updateStatus$.next(res);
    });
  }

  onNewMessage$(): Observable<MessageRes> {
    return this.newMessage$.asObservable();
  }

  onUpdateMessage$(): Observable<MessageRes> {
    return this.updateMessage$.asObservable();
  }

  onStepCompleted$(): Observable<StepCompletedEvent> {
    return this.stepCompleted$.asObservable();
  }

  onStepStarted$(): Observable<StepStartedEvent> {
    return this.stepStarted$.asObservable();
  }

  onTablePreview$(): Observable<MessageRes> {
    return this.tablePreview$.asObservable();
  }

  onPartAdded$(): Observable<MessagePartRes> {
    return this.partAdded$.asObservable();
  }

  onUpdateStatus$(): Observable<UpdateStatusEvent> {
    return this.updateStatus$.asObservable();
  }

  public sendMessage(chatId: string, message: string): Promise<void> {
    if (!this.hubConnection) {
      return Promise.reject(new Error('SignalR connection not established'));
    }

    return this.hubConnection
      .invoke(SIGNALR_EVENTS.SEND_MESSAGE, chatId, message)
      .catch(err => {
        throw err;
      });
  }

  public leaveChatGroup(chatId: string): Promise<void> {
    if (!this.hubConnection) {
      return Promise.resolve();
    }

    return this.hubConnection
      .invoke(SIGNALR_EVENTS.LEAVE_CHAT_GROUP, chatId)
      .then(() => {
        if (this.activeChatGroupId === chatId) {
          this.activeChatGroupId = null;
        }
      })
      .catch(() => undefined);
  }

  public disconnect(): Promise<void> {
    if (!this.hubConnection) {
      return Promise.resolve();
    }

    const groupId = this.activeChatGroupId;
    const connection = this.hubConnection;

    return Promise.resolve()
      .then(() => groupId ? this.leaveChatGroup(groupId) : undefined)
      .then(() => connection.stop())
      .then(() => {
        this.hubConnection = null;
        this.activeChatGroupId = null;
        this.connected.next(false);
      });
  }
}
