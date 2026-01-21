import {Injectable, signal} from '@angular/core';
import {BoardDetailRes} from '@api/boards/models/board-detail.res';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';

@Injectable()
export class BoardStateService {
  private _board = signal<BoardDetailRes | null>(null);
  private _unplacedWidgets = signal<BoardWidgetRes[]>([]);
  private _placedWidgets = signal<BoardWidgetRes[]>([]);
  private _loading = signal<boolean>(false);
  private _error = signal<string | null>(null);

  readonly board = this._board.asReadonly();
  readonly unplacedWidgets = this._unplacedWidgets.asReadonly();
  readonly placedWidgets = this._placedWidgets.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  setBoard(board: BoardDetailRes | null): void {
    this._board.set(board);
    if (board?.placedWidgets) {
      this._placedWidgets.set(board.placedWidgets);
    }
  }

  setUnplacedWidgets(widgets: BoardWidgetRes[]): void {
    this._unplacedWidgets.set(widgets);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  setError(error: string | null): void {
    this._error.set(error);
  }

  addPlacedWidget(widget: BoardWidgetRes): void {
    this._placedWidgets.update(widgets => [...widgets, widget]);
    this._unplacedWidgets.update(widgets => widgets.filter(w => w.id !== widget.id));
  }

  removeWidget(widgetId: string): void {
    this._placedWidgets.update(widgets => widgets.filter(w => w.id !== widgetId));
    this._unplacedWidgets.update(widgets => widgets.filter(w => w.id !== widgetId));
  }

  updateWidget(widget: BoardWidgetRes): void {
    this._placedWidgets.update(widgets =>
      widgets.map(w => w.id === widget.id ? widget : w)
    );
  }

  updateWidgetLayout(widgetId: string, x: number, y: number, w: number, h: number): void {
    this._placedWidgets.update(widgets =>
      widgets.map(widget =>
        widget.id === widgetId ? {...widget, x, y, w, h} : widget
      )
    );
  }

  clear(): void {
    this._board.set(null);
    this._unplacedWidgets.set([]);
    this._placedWidgets.set([]);
    this._loading.set(false);
    this._error.set(null);
  }
}
