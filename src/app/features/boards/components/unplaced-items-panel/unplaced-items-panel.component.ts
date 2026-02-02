import {Component, ElementRef, input, OnDestroy, output, signal, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {ButtonModule} from 'primeng/button';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';

@Component({
  selector: 'app-unplaced-items-panel',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './unplaced-items-panel.component.html',
  styleUrl: './unplaced-items-panel.component.scss'
})
export class UnplacedItemsPanelComponent implements OnDestroy {
  private static readonly storageKey = 'board.selectedWidgetPanelHeight';
  private static readonly minHeight = 140;

  @ViewChild('panelRoot', {static: true}) panelRoot?: ElementRef<HTMLElement>;

  widgets = input.required<BoardWidgetRes[]>();
  selectedWidget = input<BoardWidgetRes | null>(null);

  onCreateText = output<void>();
  onPlace = output<BoardWidgetRes>();
  onDelete = output<string>();
  onRenameSelected = output<BoardWidgetRes>();
  onDeleteSelected = output<string>();

  selectedPanelHeight = signal<number>(200);
  isResizing = false;

  private resizeStartY = 0;
  private resizeStartHeight = 0;

  constructor() {
    const saved = localStorage.getItem(UnplacedItemsPanelComponent.storageKey);
    const parsed = saved ? Number(saved) : NaN;
    if (!Number.isNaN(parsed) && parsed > 0) {
      this.selectedPanelHeight.set(parsed);
    }
  }

  ngOnDestroy(): void {
    this.teardownResizeListeners();
  }

  startResize(event: PointerEvent): void {
    event.preventDefault();
    this.isResizing = true;
    this.resizeStartY = event.clientY;
    this.resizeStartHeight = this.selectedPanelHeight();
    window.addEventListener('pointermove', this.onResizeMove);
    window.addEventListener('pointerup', this.onResizeEnd);
  }

  private onResizeMove = (event: PointerEvent): void => {
    if (!this.isResizing) return;
    const delta = this.resizeStartY - event.clientY;
    const nextHeight = this.resizeStartHeight + delta;
    this.selectedPanelHeight.set(this.clampHeight(nextHeight));
  };

  private onResizeEnd = (): void => {
    if (!this.isResizing) return;
    this.isResizing = false;
    this.teardownResizeListeners();
    localStorage.setItem(
      UnplacedItemsPanelComponent.storageKey,
      String(this.selectedPanelHeight())
    );
  };

  private teardownResizeListeners(): void {
    window.removeEventListener('pointermove', this.onResizeMove);
    window.removeEventListener('pointerup', this.onResizeEnd);
  }

  private clampHeight(value: number): number {
    const maxHeight = this.getMaxHeight();
    return Math.max(UnplacedItemsPanelComponent.minHeight, Math.min(maxHeight, Math.round(value)));
  }

  private getMaxHeight(): number {
    const container = this.panelRoot?.nativeElement;
    if (!container) return 360;
    return Math.max(
      UnplacedItemsPanelComponent.minHeight,
      container.clientHeight - 160
    );
  }

  getWidgetIcon(type: BoardWidgetType): string {
    switch (type) {
      case BoardWidgetType.Table:
        return 'pi pi-table';
      case BoardWidgetType.Chart:
        return 'pi pi-chart-bar';
      case BoardWidgetType.Text:
        return 'pi pi-file-edit';
      default:
        return 'pi pi-question-circle';
    }
  }

  getWidgetTypeName(type: BoardWidgetType): string {
    switch (type) {
      case BoardWidgetType.Table:
        return 'Table';
      case BoardWidgetType.Chart:
        return 'Chart';
      case BoardWidgetType.Text:
        return 'Text';
      default:
        return 'Unknown';
    }
  }
}
