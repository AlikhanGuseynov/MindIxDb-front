import {MessagePartType} from '@api/chat/models/message-part.type';

interface MessagePartBase {
  id: string;
  messageId: string;
  order: number;
  createdAt: string;
  stepId: string;
}

export type MessagePartRes =
  | (MessagePartBase & {
  type: MessagePartType.Table;
  payloadJson: MessagePartResTablePayload;
})
| (MessagePartBase & {
  type: MessagePartType.Text;
  payloadJson: TextPayload;
})
| (MessagePartBase & {
  type: MessagePartType.Chart;
  payloadJson: MessagePartResTablePayload;
})
| (MessagePartBase & {
  type: MessagePartType.Error;
  payloadJson: MessagePartResTablePayload;
});


interface TextPayload {
  text: string;
}

export interface MessagePartResTablePayload {
  stepId: string;
  title: string;
  columns: {
    name: string;
    type: string;
  }[];
  tableRef: {
    resultId: string;
    preview: (string | number)[][];
    previewLimit: number;
    rowCount: number;
    truncated: boolean;
  };
}
