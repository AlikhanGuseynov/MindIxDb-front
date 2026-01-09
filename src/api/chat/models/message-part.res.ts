import {MessagePartType} from '@api/chat/models/message-part.type';

export interface MessagePartRes {
  id: string;
  messageId: string;
  order: number;
  type: MessagePartType;
  payloadJson: any;
  createdAt: string;
}

interface ChartPayload {
  stepId: string;
  chart: unknown;
}
