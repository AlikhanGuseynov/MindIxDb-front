import {MessageStatusEnum} from '@shared/enums/message-status.enum';

export interface MessageRes {
  answer: string;
  createdAt: string;
  id: string;
  question: string;
  senderId: string;
  error: string;
  status: MessageStatusEnum;
  chatId: number;
}
