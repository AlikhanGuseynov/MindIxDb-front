import {Component, input, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ButtonModule} from 'primeng/button';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';
import {SendToBoardDialogComponent} from '../send-to-board-dialog/send-to-board-dialog.component';

@Component({
  selector: 'app-send-to-board-button',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    MenuModule,
    SendToBoardDialogComponent
  ],
  templateUrl: './send-to-board-button.component.html',
  styleUrl: './send-to-board-button.component.scss'
})
export class SendToBoardButtonComponent {
  messageId = input.required<string>();
  resultKind = input.required<'table' | 'chart'>();
  orgId = input.required<string>();

  showDialog = signal<boolean>(false);

  menuItems: MenuItem[] = [
    {
      label: 'Send to board',
      icon: 'pi pi-send',
      command: () => this.showDialog.set(true)
    }
  ];

  handleSuccess(event: {boardId: string; boardName: string}): void {
    // Optionally navigate to board or show toast
    console.log('Sent to board:', event);
  }
}
