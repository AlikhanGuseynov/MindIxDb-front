import {Injectable} from '@angular/core';
import {CreateChatReq} from '@api/chat/models/create-chat.req';
import {Observable} from 'rxjs';
import {HttpClient, HttpParams} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {MessageRes} from '@api/chat/models/message.res';
import {CreateMessageReq} from '@api/chat/models/create-message.req';
import {CreateChatRes} from '@api/chat/models/create-chat.res';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  constructor(
    private _http: HttpClient,
    private appConfig: AppConfigService
  ) {
  }

  private get baseUrl(): string {
    return `${this.appConfig.baseUrl}/api/chat`;
  }

  createChat(body: CreateChatReq): Observable<CreateChatRes> {
    return this._http.post<CreateChatRes>(this.baseUrl, body);
  }

  getMessages(
    chatId: string,
    page: number = 1,
    limit: number = 20
  ): Observable<MessageRes[]> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString());
    return this._http.get<MessageRes[]>(
      `${this.baseUrl}/${chatId}/messages`,
      {params}
    );
  }

  sendMessage(
    chatId: string,
    body: CreateMessageReq
  ): Observable<void> {
    return this._http.post<void>(
      `${this.baseUrl}/${chatId}/messages`,
      body
    );
  }
}
