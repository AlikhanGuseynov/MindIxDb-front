import {Component, effect, ElementRef, input, OnDestroy, output, signal, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {ButtonModule} from 'primeng/button';
import {FormsModule} from '@angular/forms';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';
import {Editor, NgxEditorModule, Toolbar} from 'ngx-editor';
import {FormControl, ReactiveFormsModule} from '@angular/forms';

@Component({
  selector: 'app-unplaced-items-panel',
  standalone: true,
  imports: [CommonModule, ButtonModule, FormsModule, NgxEditorModule, ReactiveFormsModule],
  templateUrl: './unplaced-items-panel.component.html',
  styleUrl: './unplaced-items-panel.component.scss'
})
export class UnplacedItemsPanelComponent implements OnDestroy {
  private static readonly storageKey = 'board.selectedWidgetPanelHeight';
  private static readonly minHeight = 140;

  @ViewChild('panelRoot', {static: true}) panelRoot?: ElementRef<HTMLElement>;

  readonly BoardWidgetType = BoardWidgetType;

  widgets = input.required<BoardWidgetRes[]>();
  selectedWidget = input<BoardWidgetRes | null>(null);

  onCreateText = output<void>();
  onPlace = output<BoardWidgetRes>();
  onDelete = output<string>();
  onRenameSelectedTitle = output<{widget: BoardWidgetRes; title: string | null}>();
  onUpdateSelectedText = output<{widget: BoardWidgetRes; textHtml: string | null}>();
  onDeleteSelected = output<string>();

  selectedPanelHeight = signal<number>(200);
  isResizing = false;
  isEditingTitle = false;
  editTitle = '';
  editor = new Editor();
  htmlContent = new FormControl('');
  toolbar: Toolbar = [
    ['bold', 'italic'],
    ['underline', 'strike'],
    ['ordered_list', 'bullet_list'],
    [{heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']}],
    ['link'],
    ['text_color', 'background_color'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
  ];

  private resizeStartY = 0;
  private resizeStartHeight = 0;
  private pendingTitleWidget: BoardWidgetRes | null = null;

  @ViewChild('titleInput') titleInput?: ElementRef<HTMLInputElement>;

  constructor() {
    const saved = localStorage.getItem(UnplacedItemsPanelComponent.storageKey);
    const parsed = saved ? Number(saved) : NaN;
    if (!Number.isNaN(parsed) && parsed > 0) {
      this.selectedPanelHeight.set(parsed);
    }

    effect(() => {
      const widget = this.selectedWidget();
      if (!widget || widget.type !== BoardWidgetType.Text) return;
      const nextValue = widget.textHtml ?? '';
      if (this.htmlContent.value !== nextValue) {
        this.htmlContent.setValue(nextValue, {emitEvent: false});
      }
    });
  }

  ngOnDestroy(): void {
    this.teardownResizeListeners();
    this.editor.destroy();
  }

  startTitleEdit(widget: BoardWidgetRes): void {
    this.isEditingTitle = true;
    this.editTitle = widget.title ?? '';
    this.pendingTitleWidget = widget;
    setTimeout(() => {
      this.titleInput?.nativeElement.focus();
      this.titleInput?.nativeElement.select();
    }, 0);
  }

  finishTitleEdit(): void {
    if (!this.isEditingTitle || !this.pendingTitleWidget) return;
    const title = this.editTitle.trim();
    const nextTitle = title.length ? title : null;
    if (nextTitle !== this.pendingTitleWidget.title) {
      this.onRenameSelectedTitle.emit({widget: this.pendingTitleWidget, title: nextTitle});
    }
    this.isEditingTitle = false;
    this.pendingTitleWidget = null;
  }

  cancelTitleEdit(): void {
    this.isEditingTitle = false;
    this.pendingTitleWidget = null;
  }

  saveSelectedText(): void {
    const widget = this.selectedWidget();
    if (!widget || widget.type !== BoardWidgetType.Text) return;
    const nextValue = this.htmlContent.value ?? '';
    const nextTextHtml = nextValue.length ? nextValue : null;
    if (nextTextHtml === widget.textHtml) return;
    this.onUpdateSelectedText.emit({widget, textHtml: nextTextHtml});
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
