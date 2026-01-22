import {BoardWidgetType} from './board-widget-type.enum';

export interface BoardWidgetRes {
  id: string | null;
  type: BoardWidgetType;
  title: string | null;
  isPlaced: boolean;
  x: number | null;
  y: number | null;
  w: number | null;
  h: number | null;
  textHtml: string | null;
  dataJson: string | null;
  sourceMessageId: string | null;
  createdAt: string;
  updatedAt: string;
}

