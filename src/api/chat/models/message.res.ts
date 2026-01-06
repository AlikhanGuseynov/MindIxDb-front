import {MessageStatusEnum} from '@shared/enums/message-status.enum';
import {MessagePartRes} from '@api/chat/models/message-part.res';

export interface MessageRes {
  answer: string;
  aiAnswer: string;
  createdAt: string;
  id: string;
  question: string;
  senderId: string;
  errorMessage: string;
  query: string;
  explanation: string;
  status: MessageStatusEnum;
  chatId: number;
  parts?: MessagePartRes[];
}
