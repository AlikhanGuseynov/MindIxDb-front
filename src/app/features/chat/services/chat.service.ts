import { Injectable } from '@angular/core';
import { BehaviorSubject, delay, of } from 'rxjs';
import {ChatState, Message} from '../chat/chat.component';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private chatState = new BehaviorSubject<ChatState>({
    messages: [
      {
        id: '1',
        text: 'Hey there! Welcome to the chat 👋',
        timestamp: new Date(Date.now() - 300000),
        isOwn: false,
        status: 'read'
      },
      {
        id: '2',
        text: 'How can I help you today?',
        timestamp: new Date(Date.now() - 240000),
        isOwn: false,
        status: 'read'
      }
    ],
    isTyping: false,
    onlineUsers: 1
  });

  public chatState$ = this.chatState.asObservable();

  sendMessage(text: string): void {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      timestamp: new Date(),
      isOwn: true,
      status: 'sending'
    };

    // Add the message immediately
    const currentState = this.chatState.value;
    this.chatState.next({
      ...currentState,
      messages: [...currentState.messages, newMessage]
    });

    // Simulate message status updates
    setTimeout(() => {
      this.updateMessageStatus(newMessage.id, 'sent');
    }, 500);

    setTimeout(() => {
      this.updateMessageStatus(newMessage.id, 'delivered');
    }, 1000);

    setTimeout(() => {
      this.updateMessageStatus(newMessage.id, 'read');
    }, 1500);

    // Simulate bot response
    setTimeout(() => {
      this.simulateBotResponse();
    }, 2000);
  }

  private updateMessageStatus(messageId: string, status: Message['status']): void {
    const currentState = this.chatState.value;
    const updatedMessages = currentState.messages.map(msg =>
      msg.id === messageId ? { ...msg, status } : msg
    );

    this.chatState.next({
      ...currentState,
      messages: updatedMessages
    });
  }

  private simulateBotResponse(): void {
    const responses = [
      "That's interesting! Tell me more.",
      "I understand. How does that make you feel?",
      "Thanks for sharing that with me.",
      "That's a great point! What do you think about it?",
      "I see. Can you elaborate on that?"
    ];

    // Show typing indicator
    const currentState = this.chatState.value;
    this.chatState.next({
      ...currentState,
      isTyping: true
    });

    // Send response after delay
    setTimeout(() => {
      const botMessage: Message = {
        id: Date.now().toString(),
        text: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date(),
        isOwn: false,
        status: 'read'
      };

      const newState = this.chatState.value;
      this.chatState.next({
        ...newState,
        messages: [...newState.messages, botMessage],
        isTyping: false
      });
    }, 1500);
  }
}
