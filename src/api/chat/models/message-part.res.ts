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
  payloadJson: TablePayload;
})
| (MessagePartBase & {
  type: MessagePartType.Text;
  payloadJson: TextPayload;
})
| (MessagePartBase & {
  type: MessagePartType.Chart;
  payloadJson: TablePayload;
})
| (MessagePartBase & {
  type: MessagePartType.Error;
  payloadJson: TablePayload;
});


interface TextPayload {
  text: string;
}

interface TablePayload {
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
