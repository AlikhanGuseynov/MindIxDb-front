import {Component, Input, input} from '@angular/core';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {CommonModule} from '@angular/common';
import {TableModule} from 'primeng/table';
import {MessagePartResTablePayload} from '@api/chat/models/message-part.res';
import {ChatTableComponent} from '@shared/components/shared/chat-table/chat-table.component';

@Component({
  selector: 'app-table-result-widget',
  standalone: true,
  imports: [CommonModule, TableModule, ChatTableComponent],
  templateUrl: './table-result-widget.component.html',
  styleUrl: './table-result-widget.component.scss'
})
export class TableResultWidgetComponent {
  widget = input.required<BoardWidgetRes>();
  editMode = input<boolean>(false);

  tableData = input<MessagePartResTablePayload | undefined>(undefined);

}
