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
import {ActivatedRoute, Router} from '@angular/router';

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
  template: `
    <p-dialog
      header="Send to Board"
      [visible]="visible()"
      [modal]="true"
      [style]="{width: '450px'}"
      [draggable]="false"
      (onHide)="onClose.emit()">
      <div class="flex flex-col gap-4">
        @if (showCreateBoard()) {
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">New Board Name</label>
            <input
              pInputText
              type="text"
              [(ngModel)]="newBoardName"
              placeholder="Enter board name"
              class="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
              (keyup.enter)="createAndSend()" />
          </div>
        } @else {
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">Select Board</label>
            <p-dropdown
              [(ngModel)]="selectedBoard"
              [options]="boards()"
              optionLabel="name"
              placeholder="Choose a board"
              class="w-full"
              [filter]="true"
              filterBy="name">
            </p-dropdown>
          </div>

          <button
            pButton
            type="button"
            label="Create new board"
            icon="pi pi-plus"
            class="p-button-text p-button-secondary p-button-sm"
            (click)="showCreateBoard.set(true)">
          </button>
        }

        <div>
          <label class="block text-sm font-semibold text-gray-900 mb-2">Widget Title (Optional)</label>
          <input
            pInputText
            type="text"
            [(ngModel)]="widgetTitle"
            placeholder="Enter title"
            class="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm" />
        </div>
      </div>

      <ng-template pTemplate="footer">
        @if (showCreateBoard()) {
          <button
            pButton
            type="button"
            label="Back"
            class="p-button-text p-button-secondary"
            (click)="showCreateBoard.set(false)">
          </button>
          <button
            pButton
            type="button"
            label="Create & Send"
            class="p-button-outlined p-button-secondary"
            [disabled]="!newBoardName || saving()"
            (click)="createAndSend()">
          </button>
        } @else {
          <button
            pButton
            type="button"
            label="Cancel"
            class="p-button-text p-button-secondary"
            (click)="onClose.emit()">
          </button>
          <button
            pButton
            type="button"
            label="Send"
            class="p-button-outlined p-button-secondary"
            [disabled]="!selectedBoard || saving()"
            (click)="send()">
          </button>
        }
      </ng-template>
    </p-dialog>
  `
})
export class SendToBoardDialogComponent implements OnInit {
  visible = input.required<boolean>();
  messageId = input.required<string>();
  resultKind = input.required<string>();

  onClose = output<void>();
  onSuccess = output<{boardId: string; boardName: string}>();

  private boardsService = inject(BoardsService);
  private widgetsService = inject(BoardWidgetsService);
  private messageService = inject(MessageService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  boards = signal<BoardRes[]>([]);
  loading = signal<boolean>(false);
  saving = signal<boolean>(false);
  showCreateBoard = signal<boolean>(false);

  selectedBoard: BoardRes | null = null;
  widgetTitle = '';
  newBoardName = '';

  private projectId = '';

  ngOnInit(): void {
    const params = this.route.snapshot.params;
    this.projectId = params['projectId'] || '';
    this.loadBoards();
  }

  loadBoards(): void {
    this.loading.set(true);
    this.boardsService.list(this.projectId).subscribe({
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
      this.projectId,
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
    this.boardsService.create(this.projectId, {name: this.newBoardName}).subscribe({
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
