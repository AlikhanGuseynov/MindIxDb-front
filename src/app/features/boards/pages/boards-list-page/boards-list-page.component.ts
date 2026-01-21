import {Component, inject, OnInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {BoardsService} from '@api/boards/boards.service';
import {BoardRes} from '@api/boards/models/board.res';
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {FormsModule} from '@angular/forms';
import {MessageService} from 'primeng/api';
import {MenuModule} from 'primeng/menu';
import {MenuItem} from 'primeng/api';

@Component({
  selector: 'app-boards-list-page',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    FormsModule,
    MenuModule
  ],
  template: `
    <div class="bg-white min-h-screen">
      <div class="px-8 py-6">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl font-semibold text-gray-900">Boards</h1>
          <button
            pButton
            type="button"
            label="New Board"
            icon="pi pi-plus"
            class="p-button-outlined p-button-secondary"
            (click)="showCreateDialog = true">
          </button>
        </div>

        @if (loading()) {
          <div class="flex items-center justify-center py-12">
            <i class="pi pi-spin pi-spinner text-blue-500 text-2xl"></i>
          </div>
        } @else if (boards().length === 0) {
          <div class="text-center py-12">
            <i class="pi pi-table text-6xl text-gray-300 mb-4"></i>
            <h3 class="text-lg font-semibold text-gray-900 mb-2">No boards yet</h3>
            <p class="text-sm text-gray-700 mb-4">Create your first board to organize charts and tables</p>
            <button
              pButton
              type="button"
              label="Create Board"
              icon="pi pi-plus"
              class="p-button-outlined p-button-secondary"
              (click)="showCreateDialog = true">
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (board of boards(); track board.id) {
              <div class="rounded-2xl border border-gray-300 bg-white p-6 hover:border-blue-300 transition-colors cursor-pointer"
                   (click)="openBoard(board.id!)">
                <div class="flex items-start justify-between mb-2">
                  <h3 class="text-base font-semibold text-gray-900 flex-1">{{ board.name }}</h3>
                  <button
                    pButton
                    type="button"
                    icon="pi pi-ellipsis-v"
                    class="p-button-text p-button-secondary p-button-sm"
                    (click)="openMenu($event, board); $event.stopPropagation()">
                  </button>
                </div>
                <div class="text-xs text-gray-700 flex items-center gap-4">
                  <span>{{ formatDate(board.updatedAt) }}</span>
                  @if (board.isPublic) {
                    <span class="flex items-center gap-1">
                      <i class="pi pi-link text-blue-500"></i>
                      Public
                    </span>
                  }
                </div>
              </div>
            }
          </div>
        }

        <p-menu #menu [model]="menuItems" [popup]="true"></p-menu>

        <p-dialog
          header="Create Board"
          [(visible)]="showCreateDialog"
          [modal]="true"
          [style]="{width: '450px'}"
          [draggable]="false">
          <div class="flex flex-col gap-4">
            <div>
              <label class="block text-sm font-semibold text-gray-900 mb-2">Board Name</label>
              <input
                pInputText
                type="text"
                [(ngModel)]="newBoardName"
                placeholder="Enter board name"
                class="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                (keyup.enter)="createBoard()" />
            </div>
          </div>
          <ng-template pTemplate="footer">
            <button
              pButton
              type="button"
              label="Cancel"
              class="p-button-text p-button-secondary"
              (click)="showCreateDialog = false">
            </button>
            <button
              pButton
              type="button"
              label="Create"
              class="p-button-outlined p-button-secondary"
              [disabled]="!newBoardName || creating()"
              (click)="createBoard()">
            </button>
          </ng-template>
        </p-dialog>

        <p-dialog
          header="Rename Board"
          [(visible)]="showRenameDialog"
          [modal]="true"
          [style]="{width: '450px'}"
          [draggable]="false">
          <div class="flex flex-col gap-4">
            <div>
              <label class="block text-sm font-semibold text-gray-900 mb-2">Board Name</label>
              <input
                pInputText
                type="text"
                [(ngModel)]="editBoardName"
                placeholder="Enter board name"
                class="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                (keyup.enter)="renameBoard()" />
            </div>
          </div>
          <ng-template pTemplate="footer">
            <button
              pButton
              type="button"
              label="Cancel"
              class="p-button-text p-button-secondary"
              (click)="showRenameDialog = false">
            </button>
            <button
              pButton
              type="button"
              label="Save"
              class="p-button-outlined p-button-secondary"
              [disabled]="!editBoardName"
              (click)="renameBoard()">
            </button>
          </ng-template>
        </p-dialog>
      </div>
    </div>
  `,
  styles: []
})
export class BoardsListPageComponent implements OnInit {
  private boardsService = inject(BoardsService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);

  boards = signal<BoardRes[]>([]);
  loading = signal<boolean>(false);
  creating = signal<boolean>(false);

  showCreateDialog = false;
  showRenameDialog = false;
  newBoardName = '';
  editBoardName = '';
  selectedBoard: BoardRes | null = null;

  menuItems: MenuItem[] = [
    {
      label: 'Rename',
      icon: 'pi pi-pencil',
      command: () => this.showRenameDialogForBoard()
    },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: () => this.deleteBoard()
    }
  ];

  ngOnInit(): void {
    this.loadBoards();
  }

  loadBoards(): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    if (!projectId) return;

    this.loading.set(true);
    this.boardsService.list(projectId).subscribe({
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

  createBoard(): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    if (!projectId || !this.newBoardName) return;

    this.creating.set(true);
    this.boardsService.create(projectId, {name: this.newBoardName}).subscribe({
      next: board => {
        this.creating.set(false);
        this.showCreateDialog = false;
        this.newBoardName = '';
        this.loadBoards();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Board created successfully'
        });
      },
      error: () => {
        this.creating.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to create board'
        });
      }
    });
  }

  openBoard(boardId: string): void {
    const orgId = this.route.snapshot.paramMap.get('orgId');
    const projectId = this.route.snapshot.paramMap.get('projectId');
    this.router.navigate(['/organization', orgId, 'project', projectId, 'boards', boardId]);
  }

  openMenu(event: Event, board: BoardRes): void {
    this.selectedBoard = board;
    (event.target as HTMLElement).dispatchEvent(new Event('click'));
  }

  showRenameDialogForBoard(): void {
    if (!this.selectedBoard) return;
    this.editBoardName = this.selectedBoard.name || '';
    this.showRenameDialog = true;
  }

  renameBoard(): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    if (!projectId || !this.selectedBoard || !this.editBoardName) return;

    this.boardsService.update(projectId, this.selectedBoard.id!, {
      name: this.editBoardName,
      isPublic: this.selectedBoard.isPublic
    }).subscribe({
      next: () => {
        this.showRenameDialog = false;
        this.loadBoards();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Board renamed successfully'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to rename board'
        });
      }
    });
  }

  deleteBoard(): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    if (!projectId || !this.selectedBoard) return;

    if (!confirm('Are you sure you want to delete this board?')) return;

    this.boardsService.delete(projectId, this.selectedBoard.id!).subscribe({
      next: () => {
        this.loadBoards();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Board deleted successfully'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to delete board'
        });
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }
}
