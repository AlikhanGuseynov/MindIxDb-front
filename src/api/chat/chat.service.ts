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
import {ChatByIdRes} from '@api/chat/models/chat-by-id.res';
import {ChatRes} from '@api/chat/models/chat.res';
import {UserChatListItemRes} from '@api/chat/models/user-chat-list-item.res';
import {safeParsePayloadJson} from '@api/chat/utils/safe-payload-json.util';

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
              a.payloadJson = safeParsePayloadJson(a.payloadJson) as never;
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

  getChatById(chatId: string): Observable<ChatByIdRes> {
    return this._http.get<ChatByIdRes>(`${this.baseUrl}/${chatId}`);
  }

  getByOrganization(
    orgId: string,
    options?: {
      page?: number;
      limit?: number;
      projectId?: string;
      databaseId?: string;
    }
  ): Observable<ChatRes[]> {
    let params = new HttpParams();

    if (options?.page !== undefined) {
      params = params.set('page', options.page.toString());
    }
    if (options?.limit !== undefined) {
      params = params.set('limit', options.limit.toString());
    }
    if (options?.projectId) {
      params = params.set('projectId', options.projectId);
    }
    if (options?.databaseId) {
      params = params.set('databaseId', options.databaseId);
    }

    return this._http.get<ChatRes[]>(`${this.baseUrl}/by-organization/${orgId}`, { params });
  }

  getMyChats(options?: { page?: number; limit?: number }): Observable<UserChatListItemRes[]> {
    let params = new HttpParams();

    if (options?.page !== undefined) {
      params = params.set('page', options.page.toString());
    }
    if (options?.limit !== undefined) {
      params = params.set('limit', options.limit.toString());
    }

    return this._http.get<UserChatListItemRes[]>(`${this.baseUrl}/my`, { params });
  }
}
