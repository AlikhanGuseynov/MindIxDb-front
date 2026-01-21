import {Component, ElementRef, inject, OnDestroy, OnInit, ViewChild, AfterViewInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {PublicBoardsService} from '@api/public-boards/public-boards.service';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {GridStack} from 'gridstack';
import 'gridstack/dist/gridstack.min.css';

@Component({
  selector: 'app-public-board-view-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './public-board-view-page.component.html',
  styleUrl: './public-board-view-page.component.scss'
})
export class PublicBoardViewPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('gridContainer') gridContainer!: ElementRef;

  private route = inject(ActivatedRoute);
  private publicBoardsService = inject(PublicBoardsService);

  boardName = signal<string>('');
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  widgets = signal<BoardWidgetRes[]>([]);

  private grid!: GridStack;
  private token = '';

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token') || '';
    this.loadBoard();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initializeGrid(), 100);
  }

  ngOnDestroy(): void {
    this.grid?.destroy(false);
  }

  private initializeGrid(): void {
    this.grid = GridStack.init({
      column: 12,
      cellHeight: 80,
      margin: 16,
      staticGrid: true,
      disableResize: true,
      disableDrag: true
    }, this.gridContainer.nativeElement);

    this.renderWidgets();
  }

  private renderWidgets(): void {
    if (!this.grid) return;

    this.grid.removeAll(false);
    const placedWidgets = this.widgets();

    placedWidgets.forEach(widget => {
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
        this.createWidgetDisplay(container, widget);
      }
    }, 0);
  }

  private createWidgetDisplay(container: HTMLElement, widget: BoardWidgetRes): void {
    container.innerHTML = `
      <div class="rounded-xl border border-gray-300 bg-white flex flex-col h-full">
        <div class="border-b border-gray-300 px-4 py-2">
          <h3 class="text-sm font-semibold text-gray-900">${widget.title || 'Widget'}</h3>
        </div>
        <div class="flex-1 p-4 overflow-auto">
          <p class="text-sm text-gray-700">Widget content (read-only)</p>
        </div>
      </div>
    `;
  }

  loadBoard(): void {
    this.loading.set(true);
    this.error.set(null);

    this.publicBoardsService.getByToken(this.token).subscribe({
      next: board => {
        this.boardName.set(board.name || '');
        this.widgets.set(board.placedWidgets || []);
        this.loading.set(false);
        if (this.grid) {
          this.renderWidgets();
        }
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 404) {
          this.error.set('Board not found');
        } else if (err.status === 403) {
          this.error.set('This board is private');
        } else {
          this.error.set('Failed to load board');
        }
      }
    });
  }
}
