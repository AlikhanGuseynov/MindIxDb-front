import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input, OnInit,
  Renderer2, signal,
  ViewChild
} from '@angular/core';
import {NgClass, NgForOf, NgIf} from '@angular/common';
import {MessagePartRes, MessagePartResTablePayload} from '@api/chat/models/message-part.res';
import {SendToBoardButtonComponent} from '../../../features/boards/components/send-to-board-button/send-to-board-button.component';

export interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

@Component({
  selector: 'app-chat-table',
  imports: [
    SendToBoardButtonComponent
  ],
  templateUrl: './chat-table.component.html',
  styleUrl: './chat-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatTableComponent {
  @Input() data: MessagePartResTablePayload | undefined;
  @Input({ required: true }) messageId!: string;
  @Input({ required: true }) projectId!: string;
  @Input({ required: true }) orgId!: string;
}
