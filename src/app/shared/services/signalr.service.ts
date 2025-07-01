import {Injectable} from '@angular/core';
import * as signalR from '@microsoft/signalr';
import {AppConfigService} from '@shared/service/app-config.service';
import {AuthService} from '@api/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class SignalrService {

  private hubConnection!: signalR.HubConnection;

  constructor(
    private appConfig: AppConfigService,
    private authService: AuthService,
  ) {
  }

  private get connectionUrl() {
    return this.appConfig.baseUrl + '/hubs/chat'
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
        // Подключаемся к нужной комнате чата
        this.hubConnection
          .invoke('JoinChatGroup', chatId)
          .catch(err => console.error('JoinChatGroup error:', err));
      })
      .catch(err => console.error('SignalR error:', err));
  }

  public onReceiveMessage(callback: (user: string, message: string) => void) {
    this.hubConnection.on('ReceiveMessage', callback);
  }

  public sendMessage(chatId: string, message: string) {
    this.hubConnection
      .invoke('SendMessage', chatId, message)
      .then((res: any) => console.log(res))
      .catch(err => console.log(err));
  }
}
