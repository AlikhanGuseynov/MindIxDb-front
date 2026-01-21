import {Component, inject, OnInit, signal, input, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {DialogModule} from 'primeng/dialog';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {BoardsService} from '@api/boards/boards.service';
import {BoardWidgetsService} from '@api/board-widgets/board-widgets.service';
import {BoardRes} from '@api/boards/models/board.res';
import {MessageService} from 'primeng/api';

@Component({
  selector: 'app-send-to-board-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    DropdownModule
  ],
  templateUrl: './send-to-board-dialog.component.html',
  styleUrl: './send-to-board-dialog.component.scss'
})
export class SendToBoardDialogComponent implements OnInit {
  visible = input.required<boolean>();
  messageId = input.required<string>();
  resultKind = input.required<string>();
  orgId = input.required<string>();

  onClose = output<void>();
  onSuccess = output<{boardId: string; boardName: string}>();

  private boardsService = inject(BoardsService);
  private widgetsService = inject(BoardWidgetsService);
  private messageService = inject(MessageService);
  boards = signal<BoardRes[]>([]);
  loading = signal<boolean>(false);
  saving = signal<boolean>(false);
  showCreateBoard = signal<boolean>(false);

  selectedBoard: BoardRes | null = null;
  widgetTitle = '';
  newBoardName = '';

  ngOnInit(): void {
    this.loadBoards();
  }

  loadBoards(): void {
    this.loading.set(true);
    this.boardsService.list(this.orgId()).subscribe({
      next: boards => {
        this.boards.set(boards);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load boards'
        });
      }
    });
  }

  send(): void {
    if (!this.selectedBoard) return;

    this.saving.set(true);
    this.widgetsService.createWidgetFromMessage(
      this.orgId(),
      this.selectedBoard.id!,
      {
        messageId: this.messageId(),
        resultKind: this.resultKind(),
        title: this.widgetTitle || null
      }
    ).subscribe({
      next: () => {
        this.saving.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Saved to board (unplaced)'
        });
        this.onSuccess.emit({
          boardId: this.selectedBoard!.id!,
          boardName: this.selectedBoard!.name!
        });
        this.onClose.emit();
      },
      error: () => {
        this.saving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to send to board'
        });
      }
    });
  }

  createAndSend(): void {
    if (!this.newBoardName) return;

    this.saving.set(true);
    this.boardsService.create(this.orgId(), {name: this.newBoardName}).subscribe({
      next: board => {
        this.selectedBoard = board;
        this.send();
      },
      error: () => {
        this.saving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to create board'
        });
      }
    });
  }
}
