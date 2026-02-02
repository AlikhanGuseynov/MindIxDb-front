import {Component, inject, OnInit, signal, ViewChild} from '@angular/core';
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
import {Menu} from 'primeng/menu';

@Component({
  selector: 'app-boards-tab',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    FormsModule,
    MenuModule
  ],
  templateUrl: './boards-tab.component.html',
  styleUrl: './boards-tab.component.scss'
})
export class BoardsTabComponent implements OnInit {
  @ViewChild('menu') menu!: Menu;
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
  menuItems: MenuItem[] = [];

  ngOnInit(): void {
    this.loadBoards();
  }

  loadBoards(): void {
    const orgId = this.route.snapshot.paramMap.get('orgId');
    if (!orgId) return;

    this.loading.set(true);
    this.boardsService.list(orgId).subscribe({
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
    const orgId = this.route.snapshot.paramMap.get('orgId');
    if (!orgId || !this.newBoardName) return;

    this.creating.set(true);
    this.boardsService.create(orgId, {name: this.newBoardName}).subscribe({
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
    this.menuItems = this.buildMenuItems(board);
    this.menu.toggle(event);
  }

  showRenameDialogForBoard(): void {
    if (!this.selectedBoard) return;
    this.editBoardName = this.selectedBoard.name || '';
    this.showRenameDialog = true;
  }

  renameBoard(): void {
    const orgId = this.route.snapshot.paramMap.get('orgId');
    if (!orgId || !this.selectedBoard || !this.editBoardName) return;

    this.boardsService.update(orgId, this.selectedBoard.id!, {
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
    const orgId = this.route.snapshot.paramMap.get('orgId');
    if (!orgId || !this.selectedBoard) return;

    if (!confirm('Are you sure you want to delete this board?')) return;

    this.boardsService.delete(orgId, this.selectedBoard.id!).subscribe({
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

  updateBoardPublicAccess(makePublic: boolean): void {
    const orgId = this.route.snapshot.paramMap.get('orgId');
    if (!orgId || !this.selectedBoard) return;

    this.boardsService.updatePublic(orgId, this.selectedBoard.id!, {
      isPublic: makePublic,
      regenerateToken: false
    }).subscribe({
      next: () => {
        this.loadBoards();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: makePublic ? 'Board is now public' : 'Board is now private'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update board visibility'
        });
      }
    });
  }

  regeneratePublicToken(): void {
    const orgId = this.route.snapshot.paramMap.get('orgId');
    if (!orgId || !this.selectedBoard) return;

    this.boardsService.updatePublic(orgId, this.selectedBoard.id!, {
      isPublic: this.selectedBoard.isPublic,
      regenerateToken: true
    }).subscribe({
      next: () => {
        this.loadBoards();
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Public link regenerated'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to regenerate public link'
        });
      }
    });
  }

  copyPublicLink(): void {
    const link = this.getPublicLink(this.selectedBoard);
    if (!link) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Link',
        detail: 'Public link is not available'
      });
      return;
    }
    navigator.clipboard.writeText(link).then(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Copied',
        detail: 'Public link copied'
      });
    });
  }

  private buildMenuItems(board: BoardRes): MenuItem[] {
    const items: MenuItem[] = [
      {
        label: 'Rename',
        icon: 'pi pi-pencil',
        command: () => this.showRenameDialogForBoard()
      }
    ];

    if (board.isPublic) {
      items.push(
        {
          label: 'Copy Public Link',
          icon: 'pi pi-copy',
          command: () => this.copyPublicLink()
        },
        {
          label: 'Regenerate Link',
          icon: 'pi pi-refresh',
          command: () => this.regeneratePublicToken()
        },
        {
          label: 'Make Private',
          icon: 'pi pi-eye-slash',
          command: () => this.updateBoardPublicAccess(false)
        }
      );
    } else {
      items.push({
        label: 'Make Public',
        icon: 'pi pi-eye',
        command: () => this.updateBoardPublicAccess(true)
      });
    }

    items.push({
      label: 'Delete',
      icon: 'pi pi-trash',
      command: () => this.deleteBoard()
    });

    return items;
  }

  private getPublicLink(board: BoardRes | null): string | null {
    if (!board?.publicToken) {
      return null;
    }
    return `${window.location.origin}/b/${board.publicToken}`;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString();
  }
}
