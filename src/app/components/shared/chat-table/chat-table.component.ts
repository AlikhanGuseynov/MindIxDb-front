import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {MessagePartResTablePayload} from '@api/chat/models/message-part.res';
import {
  SendToBoardButtonComponent
} from '../../../features/boards/components/send-to-board-button/send-to-board-button.component';
import {WidgetActionRes} from '@shared/models/widget-action.res';
import {WidgetActionParams} from '@shared/models/widget-action.params';
import {Button} from 'primeng/button';

@Component({
  selector: 'app-chat-table',
  imports: [
    SendToBoardButtonComponent,
    Button
  ],
  templateUrl: './chat-table.component.html',
  styleUrl: './chat-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatTableComponent {
  @Input({required: true}) data!: MessagePartResTablePayload;
  @Input({required: true}) messageId!: string;
  @Input({required: true}) projectId!: string;
  @Input({required: true}) orgId!: string;
  @Input() actions: WidgetActionParams[] = [];
  @Output() onActionClick = new EventEmitter<WidgetActionRes>();

  protected afterClickToButton($event: WidgetActionParams) {
    this.onActionClick.emit({
      action: $event.action,
      data: this.data,
      messageId: this.messageId,
      projectId: this.projectId,
      orgId: this.orgId,
    })
  }
}
