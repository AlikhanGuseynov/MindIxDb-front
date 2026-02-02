import {Component, input, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';
import {ButtonModule} from 'primeng/button';

@Component({
  selector: 'app-unplaced-items-panel',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  templateUrl: './unplaced-items-panel.component.html',
  styleUrl: './unplaced-items-panel.component.scss'
})
export class UnplacedItemsPanelComponent {
  readonly BoardWidgetType = BoardWidgetType;

  widgets = input.required<BoardWidgetRes[]>();
  selectedWidget = input<BoardWidgetRes | null>(null);

  onCreateText = output<void>();
  onPlace = output<BoardWidgetRes>();
  onDelete = output<string>();
  onRenameSelected = output<BoardWidgetRes>();
  onDeleteSelected = output<string>();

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
