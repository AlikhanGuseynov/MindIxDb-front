import {Component, input} from '@angular/core';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {CommonModule} from '@angular/common';
import {TableModule} from 'primeng/table';

interface TableData {
  columns: string[];
  rows: any[][];
}

@Component({
  selector: 'app-table-result-widget',
  standalone: true,
  imports: [CommonModule, TableModule],
  template: `
    @if (tableData()) {
      <div class="overflow-auto">
        <p-table [value]="tableData()!.rows" [scrollable]="true" scrollHeight="flex">
          <ng-template pTemplate="header">
            <tr>
              @for (column of tableData()!.columns; track $index) {
                <th class="text-xs font-semibold text-gray-700 bg-gray-50 px-3 py-2">
                  {{ column }}
                </th>
              }
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-row>
            <tr class="border-t border-gray-100">
              @for (cell of row; track $index) {
                <td class="text-sm text-gray-700 px-3 py-2">
                  {{ cell }}
                </td>
              }
            </tr>
          </ng-template>
        </p-table>
      </div>
    } @else {
      <div class="flex items-center justify-center h-full">
        <p class="text-sm text-gray-700">No data available</p>
      </div>
    }
  `
})
export class TableResultWidgetComponent {
  widget = input.required<BoardWidgetRes>();
  editMode = input<boolean>(false);

  tableData = input<TableData | null>(null);
}
