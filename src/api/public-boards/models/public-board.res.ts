import {BoardWidgetRes} from '../../board-widgets/models/board-widget.res';

export interface PublicBoardRes {
  id: string | null;
  name: string | null;
  placedWidgets: BoardWidgetRes[] | null;
}
