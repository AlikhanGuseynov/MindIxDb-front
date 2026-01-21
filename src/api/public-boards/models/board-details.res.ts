import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';

export interface BoardDetailsRes {
  id: string | null;
  name: string | null;
  description: string | null;
  isPublic: boolean;
  publicToken: string | null;
  createdAt: string;
  updatedAt: string;
  placedWidgets: BoardWidgetRes[] | null;
}
