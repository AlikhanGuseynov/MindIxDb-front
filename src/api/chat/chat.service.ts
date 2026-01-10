import {Injectable} from '@angular/core';
import {CreateChatReq} from '@api/chat/models/create-chat.req';
import {map, Observable} from 'rxjs';
import {HttpClient, HttpParams} from '@angular/common/http';
import {AppConfigService} from '@shared/service/app-config.service';
import {MessageRes} from '@api/chat/models/message.res';
import {CreateMessageReq} from '@api/chat/models/create-message.req';
import {CreateChatRes} from '@api/chat/models/create-chat.res';
import {PaginationParams} from '@shared/models/pagination.params';
import {PaginationRes} from '@shared/models/pagination.res';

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

  getMessages(chatId: string, pagination: PaginationParams): Observable<PaginationRes<MessageRes>> {
    const params = new HttpParams().appendAll({...pagination})
    return this._http.get<PaginationRes<MessageRes>>(`${this.baseUrl}/${chatId}/messages`, {params})
      .pipe(
        map((res: PaginationRes<MessageRes>) => {
          console.log(res)
          res.items = res.items.map((message: MessageRes) => {
            message.parts = message.parts?.map(a => {
              console.log(a.payloadJson)
              a.payloadJson = JSON.parse(a.payloadJson as unknown as string || '{}');
              return a;
            })
            return message;
          })
          return res;
        })
      );
  }

  sendMessage(chatId: string, body: CreateMessageReq): Observable<void> {
    return this._http.post<void>(`${this.baseUrl}/${chatId}/messages`, body);
  }
}
