import {Component, input, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';
import {ButtonModule} from 'primeng/button';

@Component({
  selector: 'app-unplaced-items-panel',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="h-full flex flex-col border-l border-gray-300 bg-white">
      <div class="border-b border-gray-300 px-4 py-3">
        <h2 class="text-base font-semibold text-gray-900">Unplaced Items</h2>
        <p class="text-xs text-gray-700 mt-1">{{ widgets().length }} items</p>
      </div>

      <div class="flex-1 overflow-auto p-4">
        @if (widgets().length === 0) {
          <div class="text-center py-8">
            <i class="pi pi-inbox text-4xl text-gray-300 mb-2"></i>
            <p class="text-sm text-gray-700">No unplaced items</p>
          </div>
        } @else {
          <div class="flex flex-col gap-3">
            @for (widget of widgets(); track widget.id) {
              <div class="rounded-lg border border-gray-300 bg-white p-3 hover:border-blue-300 transition-colors">
                <div class="flex items-start gap-2 mb-2">
                  <i [class]="getWidgetIcon(widget.type)" class="text-blue-500 mt-0.5"></i>
                  <div class="flex-1 min-w-0">
                    <h3 class="text-sm font-semibold text-gray-900 truncate">
                      {{ widget.title || 'Untitled' }}
                    </h3>
                    <p class="text-xs text-gray-700">
                      {{ getWidgetTypeName(widget.type) }}
                    </p>
                  </div>
                </div>
                <div class="flex gap-2 mt-2">
                  <button
                    pButton
                    type="button"
                    label="Add to board"
                    icon="pi pi-plus"
                    class="p-button-outlined p-button-secondary p-button-sm flex-1"
                    (click)="onPlace.emit(widget)">
                  </button>
                  <button
                    pButton
                    type="button"
                    icon="pi pi-trash"
                    class="p-button-text p-button-secondary p-button-sm"
                    (click)="onDelete.emit(widget.id!)">
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class UnplacedItemsPanelComponent {
  widgets = input.required<BoardWidgetRes[]>();

  onPlace = output<BoardWidgetRes>();
  onDelete = output<string>();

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
