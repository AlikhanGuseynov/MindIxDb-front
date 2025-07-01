import {ChangeDetectionStrategy, Component, ElementRef, signal, ViewChild, WritableSignal} from '@angular/core';
import {Subscription, take, tap} from 'rxjs';
import {FormsModule} from '@angular/forms';
import {SignalrService} from '@shared/service/signalr.service';
import {NgForOf, NgIf} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {ChatService} from '@api/chat/chat.service';
import {PaginationParams} from '@shared/models/pagination.params';
import {PaginationRes} from '@shared/models/pagination.res';
import {MessageRes} from '@api/chat/models/message.res';

export interface Message {
  id: string;
  text: string;
  timestamp: Date;
  isOwn: boolean;
  status: 'sending' | 'sent' | 'delivered' | 'read';
}

export interface ChatState {
  messages: Message[];
  isTyping: boolean;
  onlineUsers: number;
}

@Component({
  selector: 'app-chat',
  imports: [
    FormsModule,
    NgForOf,
    NgIf
  ],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatComponent {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  chatState: ChatState = {
    messages: [],
    isTyping: false,
    onlineUsers: 0
  };
  newMessage = '';
  chatId: string;
  pagination = new PaginationParams();
  messages: WritableSignal<PaginationRes<MessageRes>> = signal(new PaginationRes<MessageRes>)
  private subscription = new Subscription();
  private shouldScrollToBottom = false;

  constructor(
    private chatService: ChatService,
    private signalrService: SignalrService,
    private _router: ActivatedRoute,
  ) {
    this.chatId = this._router.snapshot.params['chatId'];
    this.initConnection();
    this.getMessages();
  }

  ngOnInit(): void {

  }

  getMessages() {
    this.chatService.getMessages(this.chatId, this.pagination)
      .pipe(
        take(1),
        tap((res: PaginationRes<MessageRes>) => {
          if (this.pagination.page === 1) {
            this.messages.set(res)
          } else {
            this.messages.update((prev: PaginationRes<MessageRes>) => {
              const data = prev;
              data.page = res.page;
              data.limit = res.limit;
              data.total = res.total;
              data.items.push(...res.items);
              return data;
            })
          }
        })
      )
      .subscribe()
  }

  initConnection() {
    this.signalrService.startConnection(this.chatId)
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  sendMessage(): void {
    this.signalrService.sendMessage(this.chatId, this.newMessage)
  }

  trackByMessageId(index: number, message: Message): string {
    return message.id;
  }

  formatTime(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  }

  private scrollToBottom(): void {
    try {
      const container = this.messagesContainer.nativeElement;
      container.scrollTop = container.scrollHeight;
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }
}
