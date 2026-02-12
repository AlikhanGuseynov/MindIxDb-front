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
  payloadJson: MessagePartResTextPayload;
})
  | (MessagePartBase & {
  type: MessagePartType.Chart;
  payloadJson: MessagePartResChartPayload;
})
  | (MessagePartBase & {
  type: MessagePartType.Error;
  payloadJson: MessagePartResTablePayload;
})
  | (MessagePartBase & {
  type: MessagePartType.Suggestions;
  payloadJson: MessagePartResSuggestionsPayload;
});

export interface MessagePartResChartPayload {
  stepId: string;
  title: string;
  spec: {
    library: 'echarts';
    chartType: 'line' | 'bar' | 'pie' | 'area';
    dataset: {
      columns: string[];
      rows: (string | number | null)[][];
    };
    encoding: {
      x: string;
      y: string[];
      series?: string | null;
    };
    options?: Record<string, unknown>;
  };
}

interface MessagePartResTextPayload {
  text: string;
}

interface MessagePartResSuggestionsPayload {
  stepId: 'suggestions';
  suggestions: string[];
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
