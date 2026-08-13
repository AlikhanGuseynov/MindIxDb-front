import {Injectable} from '@angular/core';
import {Observable, Subject} from 'rxjs';
import {UserChatListItemRes} from '@api/chat/models/user-chat-list-item.res';

const PENDING_TITLE_MAX_LENGTH = 60;

/**
 * Мост между страницей чата и списком «Recent chats» в сайдбаре.
 *
 * Сайдбар загружает список один раз при старте, поэтому только что созданного
 * чата в нём нет: пользователь пишет первый вопрос и не видит чат в меню, пока
 * не перезагрузит приложение. Через SignalR это не решить — событие newMessage
 * отдаёт числовой ChatId, а список работает с хеш-идентификаторами.
 */
@Injectable({
  providedIn: 'root'
})
export class RecentChatsService {

  private upserted$ = new Subject<UserChatListItemRes>();

  onUpserted$(): Observable<UserChatListItemRes> {
    return this.upserted$.asObservable();
  }

  upsert(chat: UserChatListItemRes): void {
    this.upserted$.next(chat);
  }
}

/**
 * Временное имя чата до того, как придёт сгенерированное сервером.
 *
 * Лимит тот же, что у названия от модели, — иначе при замене строка в меню
 * заметно меняет длину.
 */
export function buildPendingChatTitle(question: string): string {
  const text = question.replace(/\s+/g, ' ').trim();

  if (text.length <= PENDING_TITLE_MAX_LENGTH) {
    return text;
  }

  const cut = text.slice(0, PENDING_TITLE_MAX_LENGTH);
  const lastSpace = cut.lastIndexOf(' ');

  // Режем по слову, но только если от вопроса останется больше половины:
  // иначе обрывок читается хуже, чем жёсткая обрезка.
  const trimmed = lastSpace > PENDING_TITLE_MAX_LENGTH / 2 ? cut.slice(0, lastSpace) : cut;

  return `${trimmed.trimEnd()}…`;
}
