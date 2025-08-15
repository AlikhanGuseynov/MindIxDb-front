import {Injectable} from '@angular/core';
import * as signalR from '@microsoft/signalr';
import {AppConfigService} from '@shared/service/app-config.service';
import {AuthService} from '@api/auth/auth.service';
import {BehaviorSubject, Observable, Subject} from 'rxjs';
import {MessageRes} from '@api/chat/models/message.res';

@Injectable({
  providedIn: 'root'
})
export class SignalrService {

  private hubConnection!: signalR.HubConnection;
  private connected = new BehaviorSubject<boolean>(false);
  private newMessage$ = new Subject<MessageRes>();
  private updateMessage$ = new Subject<MessageRes>();

  constructor(
    private appConfig: AppConfigService,
    private authService: AuthService,
  ) {
  }

  private get connectionUrl() {
    return this.appConfig.baseUrl + '/hubs/chat'
  }

  isConnected$(): Observable<boolean> {
    return this.connected.asObservable();
  }

  public startConnection(chatId: string) {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(this.connectionUrl, {
        accessTokenFactory: () => this.authService.getToken() ?? '',
      })
      .withAutomaticReconnect()
      .build();

    this.hubConnection
      .start()
      .then(() => {
        this.hubConnection
          .invoke('JoinChatGroup', chatId)
          .then(() => {
            this.connected.next(true)
            this.subOnReceiveMessage();
            this.subOnUpdateMessage();
          })
          .catch(err => this.connected.next(false));
      })
      .catch(err => console.error('SignalR error:', err));
  }

  private subOnReceiveMessage() {
    this.hubConnection.on('newMessage', (res: MessageRes) => {
      console.log('newMessage => ', res)
      this.newMessage$.next(res)
    });
  }

  private subOnUpdateMessage() {
    this.hubConnection.on('updateMessage', (res: MessageRes) => {
      console.log('updateMessage => ', res)
      this.updateMessage$.next(res)
    });
  }

  private subOnStepCompleted() {
    this.hubConnection.on('stepCompleted', (res: MessageRes) => {
      console.log('stepCompleted => ', res)
    });
  }

  private subOnTablePreview() {
    this.hubConnection.on('tablePreview', (res: MessageRes) => {
      console.log('tablePreview => ', res)
    });
  }

  onNewMessage$(): Observable<MessageRes> {
    return this.newMessage$.asObservable();
  }

  onUpdateMessage$(): Observable<MessageRes> {
    return this.updateMessage$.asObservable();
  }

  public sendMessage(chatId: string, message: string) {
    this.hubConnection
      .invoke('SendMessage', chatId, message)
      .then()
      .catch(err => console.log(err));
  }
}
