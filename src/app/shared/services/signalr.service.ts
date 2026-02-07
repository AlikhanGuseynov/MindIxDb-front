import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { AppConfigService } from '@shared/service/app-config.service';
import { AuthService } from '@api/auth/auth.service';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { MessageRes } from '@api/chat/models/message.res';
import { MessagePartRes } from '@api/chat/models/message-part.res';
import {
  IntentAnalyzedEvent,
  ClarificationNeededEvent,
  PreflightWarningEvent,
  PreflightBlockedEvent,
  EdgeCaseDetectedEvent,
  UpdateStatusEvent,
} from '@api/chat/models/agent-events';

const SIGNALR_HUBS = {
  CHAT: '/hubs/chat'
} as const;

const SIGNALR_EVENTS = {
  // Server -> Client events
  NEW_MESSAGE: 'newMessage',
  UPDATE_MESSAGE: 'updateMessage',
  STEP_COMPLETED: 'stepCompleted',
  TABLE_PREVIEW: 'tablePreview',
  PART_ADDED: 'messagePartAdded',
  INTENT_ANALYZED: 'intentAnalyzed',
  CLARIFICATION_NEEDED: 'clarificationNeeded',
  PREFLIGHT_WARNING: 'preflightWarning',
  PREFLIGHT_BLOCKED: 'preflightBlocked',
  EDGE_CASE_DETECTED: 'edgeCaseDetected',
  UPDATE_STATUS: 'updateStatus',

  // Client -> Server methods
  JOIN_CHAT_GROUP: 'JoinChatGroup',
  SEND_MESSAGE: 'SendMessage',
  LEAVE_CHAT_GROUP: 'LeaveChatGroup'
} as const;


@Injectable({
  providedIn: 'root'
})
export class SignalrService {

  private hubConnection!: signalR.HubConnection;
  private connected = new BehaviorSubject<boolean>(false);
  private newMessage$ = new Subject<MessageRes>();
  private updateMessage$ = new Subject<MessageRes>();
  private stepCompleted$ = new Subject<MessageRes>();
  private tablePreview$ = new Subject<MessageRes>();
  private partAdded$ = new Subject<MessagePartRes>();
  private intentAnalyzed$ = new Subject<IntentAnalyzedEvent>();
  private clarificationNeeded$ = new Subject<ClarificationNeededEvent>();
  private preflightWarning$ = new Subject<PreflightWarningEvent>();
  private preflightBlocked$ = new Subject<PreflightBlockedEvent>();
  private edgeCaseDetected$ = new Subject<EdgeCaseDetectedEvent>();
  private updateStatus$ = new Subject<UpdateStatusEvent>();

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
    if (this.hubConnection) {
      console.warn('SignalR connection already exists');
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
    this.subOnStepCompleted();
    this.subOnTablePreview();
    this.subOnIntentAnalyzed();
    this.subOnClarificationNeeded();
    this.subOnPreflightWarning();
    this.subOnPreflightBlocked();
    this.subOnEdgeCaseDetected();
    this.subOnUpdateStatus();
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

  private subOnStepCompleted(): void {
    this.hubConnection.on(SIGNALR_EVENTS.STEP_COMPLETED, (res: MessageRes) => {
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

  private subOnIntentAnalyzed(): void {
    this.hubConnection.on(SIGNALR_EVENTS.INTENT_ANALYZED, (res: IntentAnalyzedEvent) => {
      console.log('intentAnalyzed => ', res);
      this.intentAnalyzed$.next(res);
    });
  }

  private subOnClarificationNeeded(): void {
    this.hubConnection.on(SIGNALR_EVENTS.CLARIFICATION_NEEDED, (res: ClarificationNeededEvent) => {
      console.log('clarificationNeeded => ', res);
      this.clarificationNeeded$.next(res);
    });
  }

  private subOnPreflightWarning(): void {
    this.hubConnection.on(SIGNALR_EVENTS.PREFLIGHT_WARNING, (res: PreflightWarningEvent) => {
      console.log('preflightWarning => ', res);
      this.preflightWarning$.next(res);
    });
  }

  private subOnPreflightBlocked(): void {
    this.hubConnection.on(SIGNALR_EVENTS.PREFLIGHT_BLOCKED, (res: PreflightBlockedEvent) => {
      console.log('preflightBlocked => ', res);
      this.preflightBlocked$.next(res);
    });
  }

  private subOnEdgeCaseDetected(): void {
    this.hubConnection.on(SIGNALR_EVENTS.EDGE_CASE_DETECTED, (res: EdgeCaseDetectedEvent) => {
      console.log('edgeCaseDetected => ', res);
      this.edgeCaseDetected$.next(res);
    });
  }

  private subOnUpdateStatus(): void {
    this.hubConnection.on(SIGNALR_EVENTS.UPDATE_STATUS, (res: UpdateStatusEvent) => {
      console.log('updateStatus => ', res);
      this.updateStatus$.next(res);
    });
  }

  onNewMessage$(): Observable<MessageRes> {
    return this.newMessage$.asObservable();
  }

  onUpdateMessage$(): Observable<MessageRes> {
    return this.updateMessage$.asObservable();
  }

  onStepCompleted$(): Observable<MessageRes> {
    return this.stepCompleted$.asObservable();
  }

  onTablePreview$(): Observable<MessageRes> {
    return this.tablePreview$.asObservable();
  }

  onPartAdded$(): Observable<MessagePartRes> {
    return this.partAdded$.asObservable();
  }

  onIntentAnalyzed$(): Observable<IntentAnalyzedEvent> {
    return this.intentAnalyzed$.asObservable();
  }

  onClarificationNeeded$(): Observable<ClarificationNeededEvent> {
    return this.clarificationNeeded$.asObservable();
  }

  onPreflightWarning$(): Observable<PreflightWarningEvent> {
    return this.preflightWarning$.asObservable();
  }

  onPreflightBlocked$(): Observable<PreflightBlockedEvent> {
    return this.preflightBlocked$.asObservable();
  }

  onEdgeCaseDetected$(): Observable<EdgeCaseDetectedEvent> {
    return this.edgeCaseDetected$.asObservable();
  }

  onUpdateStatus$(): Observable<UpdateStatusEvent> {
    return this.updateStatus$.asObservable();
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
}
