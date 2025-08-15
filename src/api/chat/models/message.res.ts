import {MessageStatusEnum} from '@shared/enums/message-status.enum';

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
  tableData: string;
  tableDataAsJSON: any[];
  status: MessageStatusEnum;
  chatId: number;
}
