import {Component, input, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ButtonModule} from 'primeng/button';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';
import {SendToBoardDialogComponent} from '../send-to-board-dialog/send-to-board-dialog.component';
import {Router} from '@angular/router';

@Component({
  selector: 'app-send-to-board-button',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    MenuModule,
    SendToBoardDialogComponent
  ],
  template: `
    <div class="inline-block">
      <button
        pButton
        type="button"
        icon="pi pi-ellipsis-v"
        class="p-button-text p-button-secondary p-button-sm"
        (click)="menu.toggle($event)">
      </button>
      <p-menu #menu [model]="menuItems" [popup]="true"></p-menu>

      @if (showDialog()) {
        <app-send-to-board-dialog
          [visible]="showDialog()"
          [messageId]="messageId()"
          [resultKind]="resultKind()"
          [projectId]="projectId()"
          (onClose)="showDialog.set(false)"
          (onSuccess)="handleSuccess($event)">
        </app-send-to-board-dialog>
      }
    </div>
  `
})
export class SendToBoardButtonComponent {
  messageId = input.required<string>();
  resultKind = input.required<'table' | 'chart'>();
  projectId = input.required<string>();

  showDialog = signal<boolean>(false);

  menuItems: MenuItem[] = [
    {
      label: 'Send to board',
      icon: 'pi pi-send',
      command: () => this.showDialog.set(true)
    }
  ];

  constructor(private router: Router) {}

  handleSuccess(event: {boardId: string; boardName: string}): void {
    // Optionally navigate to board or show toast
    console.log('Sent to board:', event);
  }
}
