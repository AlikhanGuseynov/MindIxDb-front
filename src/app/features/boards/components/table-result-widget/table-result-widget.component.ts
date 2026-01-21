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
  templateUrl: './table-result-widget.component.html',
  styleUrl: './table-result-widget.component.scss'
})
export class TableResultWidgetComponent {
  widget = input.required<BoardWidgetRes>();
  editMode = input<boolean>(false);

  tableData = input<TableData | null>(null);
}
