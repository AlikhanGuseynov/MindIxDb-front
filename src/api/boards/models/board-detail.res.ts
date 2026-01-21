import {BoardWidgetRes} from '../../board-widgets/models/board-widget.res';

export interface BoardDetailRes {
  id: string | null;
  projectId: string | null;
  name: string | null;
  isPublic: boolean;
  publicToken: string | null;
  createdAt: string;
  updatedAt: string;
  placedWidgets: BoardWidgetRes[] | null;
}
