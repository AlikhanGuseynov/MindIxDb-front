import {ChangeDetectionStrategy, Component, ElementRef, ViewChild} from '@angular/core';
import {Subscription} from 'rxjs';
import {ChatService} from '../services/chat.service';
import {FormsModule} from '@angular/forms';
import {SignalrService} from '@shared/service/signalr.service';
import {NgForOf, NgIf} from '@angular/common';
import {ActivatedRoute} from '@angular/router';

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
  private subscription = new Subscription();
  private shouldScrollToBottom = false;

  constructor(
    private chatService: ChatService,
    private signalrService: SignalrService,
    private _router: ActivatedRoute,
  ) {
    this.initConnection()
  }

  ngOnInit(): void {
    this.subscription.add(
      this.chatService.chatState$.subscribe(state => {
        this.chatState = state;
        this.shouldScrollToBottom = true;
      })
    );
  }

  initConnection() {
    this.signalrService.startConnection(this._router.snapshot.params['chatId'])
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
    if (this.newMessage.trim() && !this.chatState.isTyping) {
      this.chatService.sendMessage(this.newMessage.trim());
      this.newMessage = '';
    }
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
