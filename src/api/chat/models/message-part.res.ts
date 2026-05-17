import {MessagePartType} from '@api/chat/models/message-part.type';

export type MessagePartPresentationRole = 'status' | 'artifact' | 'finding' | 'final' | 'trace' | 'error' | string;
export type MessagePartPresentationVisibility = 'visible' | 'collapsed' | string;
export type MessagePartPresentationGroup = 'main' | 'steps' | string;

export interface MessagePartPresentation {
  role: MessagePartPresentationRole;
  visibility: MessagePartPresentationVisibility;
  group: MessagePartPresentationGroup;
  stepId?: string | null;
  reason?: string | null;
}

export interface MessagePartMetadata {
  stepId?: string | null;
  title?: string | null;
  presentation?: MessagePartPresentation | null;
}

interface MessagePartBase {
  id: string;
  messageId: string;
  order: number;
  createdAt: string;
  stepId?: string | null;
  metadataJson?: MessagePartMetadata | null;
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
  payloadJson: MessagePartResErrorPayload;
});

export interface MessagePartResChartPayload {
  stepId: string;
  title: string;
  presentation?: MessagePartPresentation | null;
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

export interface MessagePartResTextPayload {
  stepId?: string | null;
  text: string;
  presentation?: MessagePartPresentation | null;
}

export interface MessagePartResErrorPayload {
  stepId?: string | null;
  message?: string | null;
  text?: string | null;
  presentation?: MessagePartPresentation | null;
}

export interface MessagePartResTablePayload {
  stepId: string;
  title: string;
  presentation?: MessagePartPresentation | null;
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
