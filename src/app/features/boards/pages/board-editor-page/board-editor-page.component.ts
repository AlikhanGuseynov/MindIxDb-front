import {Component, inject, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {BoardsService} from '@api/boards/boards.service';
import {BoardWidgetsService} from '@api/board-widgets/board-widgets.service';
import {BoardStateService} from '../../services/board-state.service';
import {WidgetRegistryService} from '../../services/widget-registry.service';
import {initializeWidgetRegistry} from '../../services/widget-registry.initializer';
import {UnplacedItemsPanelComponent} from '../../components/unplaced-items-panel/unplaced-items-panel.component';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {InputSwitchModule} from 'primeng/inputswitch';
import {InputTextModule} from 'primeng/inputtext';
import {MessageService} from 'primeng/api';
import {FormsModule} from '@angular/forms';
import {GridStack, GridStackWidget} from 'gridstack';
import 'gridstack/dist/gridstack.min.css';
import {debounceTime, Subject} from 'rxjs';

@Component({
  selector: 'app-board-editor-page',
  standalone: true,
  imports: [
    CommonModule,
    UnplacedItemsPanelComponent,
    ButtonModule,
    DialogModule,
    InputSwitchModule,
    InputTextModule,
    FormsModule
  ],
  providers: [BoardStateService],
  template: `
    <div class="h-screen flex flex-col bg-gray-50">
      <div class="border-b border-gray-300 bg-white px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <button
            pButton
            type="button"
            icon="pi pi-arrow-left"
            class="p-button-text p-button-secondary"
            (click)="goBack()">
          </button>
          <h1 class="text-lg font-semibold text-gray-900">
            {{ boardState.board()?.name || 'Board' }}
          </h1>
        </div>
        <button
          pButton
          type="button"
          label="Share"
          icon="pi pi-share-alt"
          class="p-button-outlined p-button-secondary"
          (click)="showShareDialog = true">
        </button>
      </div>

      <div class="flex-1 flex overflow-hidden">
        <div class="flex-1 overflow-auto p-6">
          @if (boardState.loading()) {
            <div class="flex items-center justify-center h-full">
              <i class="pi pi-spin pi-spinner text-blue-500 text-2xl"></i>
            </div>
          } @else {
            <div #gridContainer class="grid-stack"></div>
          }
        </div>

        <div class="w-80 flex-shrink-0">
          <app-unplaced-items-panel
            [widgets]="boardState.unplacedWidgets()"
            (onPlace)="placeWidget($event)"
            (onDelete)="deleteWidget($event)">
          </app-unplaced-items-panel>
        </div>
      </div>

      <p-dialog
        header="Share Board"
        [(visible)]="showShareDialog"
        [modal]="true"
        [style]="{width: '500px'}"
        [draggable]="false">
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <div>
              <label class="block text-sm font-semibold text-gray-900 mb-1">Public Access</label>
              <p class="text-xs text-gray-700">Allow anyone with the link to view this board</p>
            </div>
            <p-inputSwitch
              [(ngModel)]="isPublic"
              (ngModelChange)="togglePublicAccess()">
            </p-inputSwitch>
          </div>

          @if (isPublic && publicLink()) {
            <div>
              <label class="block text-sm font-semibold text-gray-900 mb-2">Public Link</label>
              <div class="flex gap-2">
                <input
                  pInputText
                  type="text"
                  [value]="publicLink()"
                  readonly
                  class="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm" />
                <button
                  pButton
                  type="button"
                  icon="pi pi-copy"
                  class="p-button-outlined p-button-secondary"
                  (click)="copyLink()">
                </button>
              </div>
              <button
                pButton
                type="button"
                label="Regenerate Token"
                icon="pi pi-refresh"
                class="p-button-text p-button-secondary p-button-sm mt-2"
                (click)="regenerateToken()">
              </button>
            </div>
          }
        </div>
        <ng-template pTemplate="footer">
          <button
            pButton
            type="button"
            label="Close"
            class="p-button-outlined p-button-secondary"
            (click)="showShareDialog = false">
          </button>
        </ng-template>
      </p-dialog>
    </div>
  `,
  styles: [`
    ::ng-deep {
      .grid-stack {
        background: transparent;
      }

      .grid-stack-item-content {
        overflow: hidden;
      }
    }
  `]
})
export class BoardEditorPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('gridContainer') gridContainer!: ElementRef;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private boardsService = inject(BoardsService);
  private widgetsService = inject(BoardWidgetsService);
  private widgetRegistry = inject(WidgetRegistryService);
  private messageService = inject(MessageService);

  boardState = inject(BoardStateService);

  private grid!: GridStack;
  private layoutChangeSubject = new Subject<void>();
  private widgetEditModes = new Map<string, boolean>();

  showShareDialog = false;
  isPublic = false;
  publicLink = signal<string>('');

  private orgId = '';
  private projectId = '';
  private boardId = '';

  ngOnInit(): void {
    initializeWidgetRegistry(this.widgetRegistry);

    this.orgId = this.route.snapshot.paramMap.get('orgId') || '';
    this.projectId = this.route.snapshot.paramMap.get('projectId') || '';
    this.boardId = this.route.snapshot.paramMap.get('boardId') || '';

    this.loadBoard();
    this.loadUnplacedWidgets();

    this.layoutChangeSubject
      .pipe(debounceTime(500))
      .subscribe(() => this.saveLayout());
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initializeGrid(), 100);
  }

  ngOnDestroy(): void {
    this.layoutChangeSubject.complete();
    this.grid?.destroy(false);
    this.boardState.clear();
  }

  private initializeGrid(): void {
    this.grid = GridStack.init({
      column: 12,
      cellHeight: 80,
      margin: 16,
      removable: false,
      resizable: {
        handles: 'se'
      },
      draggable: {
        handle: '.widget-header'
      }
    }, this.gridContainer.nativeElement);

    this.grid.on('dragstop resizestop', () => {
      this.layoutChangeSubject.next();
    });

    this.renderWidgets();
  }

  private renderWidgets(): void {
    if (!this.grid) return;

    this.grid.removeAll(false);
    const widgets = this.boardState.placedWidgets();

    widgets.forEach(widget => {
      this.addWidgetToGrid(widget);
    });
  }

  private addWidgetToGrid(widget: BoardWidgetRes): void {
    if (!this.grid) return;

    const gridItem = this.grid.addWidget({
      x: widget.x ?? 0,
      y: widget.y ?? 0,
      w: widget.w ?? 4,
      h: widget.h ?? 3,
      id: widget.id!,
      content: `<div id="widget-${widget.id}"></div>`
    });

    setTimeout(() => {
      const container = document.getElementById(`widget-${widget.id}`);
      if (container) {
        container.innerHTML = '';
        this.createWidgetFrame(container, widget);
      }
    }, 0);
  }

  private createWidgetFrame(container: HTMLElement, widget: BoardWidgetRes): void {
    const frameEl = document.createElement('app-widget-frame');
    frameEl.setAttribute('class', 'h-full');
    container.appendChild(frameEl);

    // In real implementation, would use Angular's createComponent
    // For simplicity, creating a placeholder
    container.innerHTML = `
      <div class="widget-frame rounded-xl border border-gray-300 bg-white flex flex-col h-full">
        <div class="widget-header border-b border-gray-300 px-4 py-2 flex items-center justify-between">
          <h3 class="text-sm font-semibold text-gray-900">${widget.title || 'Widget'}</h3>
          <button class="text-gray-700 hover:text-gray-900" onclick="this.dispatchEvent(new CustomEvent('delete-widget', {detail: '${widget.id}', bubbles: true}))">
            <i class="pi pi-trash text-xs"></i>
          </button>
        </div>
        <div class="flex-1 p-4 overflow-auto">
          <p class="text-sm text-gray-700">Widget content placeholder</p>
        </div>
      </div>
    `;
  }

  loadBoard(): void {
    this.boardState.setLoading(true);
    this.boardsService.getById(this.orgId, this.boardId).subscribe({
      next: board => {
        this.boardState.setBoard(board);
        this.isPublic = board.isPublic;
        if (board.publicToken) {
          this.publicLink.set(`${window.location.origin}/b/${board.publicToken}`);
        }
        this.boardState.setLoading(false);
        if (this.grid) {
          this.renderWidgets();
        }
      },
      error: () => {
        this.boardState.setLoading(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load board'
        });
      }
    });
  }

  loadUnplacedWidgets(): void {
    this.widgetsService.getUnplacedWidgets(this.orgId, this.boardId).subscribe({
      next: widgets => {
        this.boardState.setUnplacedWidgets(widgets);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load unplaced widgets'
        });
      }
    });
  }

  placeWidget(widget: BoardWidgetRes): void {
    const size = this.widgetRegistry.getDefaultSize(widget.type);
    const nextY = this.calculateNextY();

    this.widgetsService.placeWidget(this.orgId, this.boardId, widget.id!, {
      x: 0,
      y: nextY,
      w: size.w,
      h: size.h
    }).subscribe({
      next: placedWidget => {
        this.boardState.addPlacedWidget(placedWidget);
        if (this.grid) {
          this.addWidgetToGrid(placedWidget);
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Widget added to board'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to place widget'
        });
      }
    });
  }

  deleteWidget(widgetId: string): void {
    if (!confirm('Are you sure you want to delete this widget?')) return;

    this.widgetsService.delete(this.orgId, this.boardId, widgetId).subscribe({
      next: () => {
        this.boardState.removeWidget(widgetId);
        const gridItem = this.grid?.getGridItems().find(item => item.gridstackNode?.id === widgetId);
        if (gridItem) {
          this.grid?.removeWidget(gridItem, false);
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Widget deleted'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to delete widget'
        });
      }
    });
  }

  private saveLayout(): void {
    if (!this.grid) return;

    const items = this.grid.getGridItems().map(el => {
      const node = el.gridstackNode!;
      return {
        widgetId: node.id as string,
        x: node.x!,
        y: node.y!,
        w: node.w!,
        h: node.h!
      };
    });

    this.widgetsService.updateLayout(this.orgId, this.boardId, {items}).subscribe({
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to save layout'
        });
      }
    });
  }

  private calculateNextY(): number {
    if (!this.grid) return 0;
    const items = this.grid.getGridItems();
    if (items.length === 0) return 0;

    let maxY = 0;
    items.forEach(el => {
      const node = el.gridstackNode!;
      const bottom = (node.y || 0) + (node.h || 0);
      if (bottom > maxY) maxY = bottom;
    });

    return maxY;
  }

  togglePublicAccess(): void {
    this.boardsService.updatePublic(this.orgId, this.boardId, {
      isPublic: this.isPublic,
      regenerateToken: false
    }).subscribe({
      next: board => {
        if (board.publicToken) {
          this.publicLink.set(`${window.location.origin}/b/${board.publicToken}`);
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: this.isPublic ? 'Board is now public' : 'Board is now private'
        });
      },
      error: () => {
        this.isPublic = !this.isPublic;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update board settings'
        });
      }
    });
  }

  regenerateToken(): void {
    this.boardsService.updatePublic(this.orgId, this.boardId, {
      isPublic: this.isPublic,
      regenerateToken: true
    }).subscribe({
      next: board => {
        if (board.publicToken) {
          this.publicLink.set(`${window.location.origin}/b/${board.publicToken}`);
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Token regenerated successfully'
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to regenerate token'
        });
      }
    });
  }

  copyLink(): void {
    navigator.clipboard.writeText(this.publicLink()).then(() => {
      this.messageService.add({
        severity: 'success',
        summary: 'Copied',
        detail: 'Link copied to clipboard'
      });
    });
  }

  goBack(): void {
    const orgId = this.route.snapshot.paramMap.get('orgId');
    this.router.navigate(['/organization', orgId, 'project', this.projectId, 'boards']);
  }
}
