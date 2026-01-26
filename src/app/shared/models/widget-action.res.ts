import {MessagePartResChartPayload, MessagePartResTablePayload} from '@api/chat/models/message-part.res';
import {WidgetActionParams} from '@shared/models/widget-action.params';

export interface WidgetActionRes {
  action: WidgetActionParams['action'];
  data: MessagePartResTablePayload | MessagePartResChartPayload;
  messageId: string;
  projectId: string;
  orgId: string;
}
