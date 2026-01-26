type ActionType = 'board' | 'schedule';

export interface WidgetActionParams {
  action: ActionType | (string & {});
  icon: string;
  disabled?: boolean;
  hide?: boolean;
}
