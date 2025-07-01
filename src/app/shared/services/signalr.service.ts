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
          })
          .catch(err => this.connected.next(false));
      })
      .catch(err => console.error('SignalR error:', err));
  }

  private subOnReceiveMessage() {
    this.hubConnection.on('newMessage', (res: MessageRes) => this.newMessage$.next(res));
  }

  onNewMessage$(): Observable<MessageRes> {
    return this.newMessage$.asObservable();
  }

  public sendMessage(chatId: string, message: string) {
    this.hubConnection
      .invoke('SendMessage', chatId, message)
      .then((res: any) => console.log(res))
      .catch(err => console.log(err));
  }
}
