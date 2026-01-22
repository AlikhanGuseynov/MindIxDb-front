import {
  ApplicationRef,
  AfterViewInit,
  Component,
  ComponentRef,
  createComponent,
  ElementRef,
  EnvironmentInjector,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild
} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute} from '@angular/router';
import {PublicBoardsService} from '@api/public-boards/public-boards.service';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {GridStack} from 'gridstack';
import 'gridstack/dist/gridstack.min.css';
import {WidgetFrameComponent} from '../../components/widget-frame/widget-frame.component';
import {WidgetRegistryService} from '../../services/widget-registry.service';
import {initializeWidgetRegistry} from '../../services/widget-registry.initializer';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';

@Component({
  selector: 'app-public-board-view-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './public-board-view-page.component.html',
  styleUrl: './public-board-view-page.component.scss'
})
export class PublicBoardViewPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('gridContainer') gridContainer!: ElementRef;

  private appRef = inject(ApplicationRef);
  private environmentInjector = inject(EnvironmentInjector);
  private route = inject(ActivatedRoute);
  private publicBoardsService = inject(PublicBoardsService);
  private widgetRegistry = inject(WidgetRegistryService);

  boardName = signal<string>('');
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  widgets = signal<BoardWidgetRes[]>([]);

  private grid!: GridStack;
  private token = '';
  private widgetFrameRefs = new Map<string, ComponentRef<WidgetFrameComponent>>();

  ngOnInit(): void {
    initializeWidgetRegistry(this.widgetRegistry);
    this.token = this.route.snapshot.paramMap.get('token') || '';
    this.loadBoard();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initializeGrid(), 100);
  }

  ngOnDestroy(): void {
    this.grid?.destroy(false);
    this.clearWidgetFrames();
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

    this.clearWidgetFrames();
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
      id: widget.id!
    }) as HTMLElement;

    const content = gridItem.querySelector('.grid-stack-item-content');
    if (!content) return;

    const host = document.createElement('div');
    host.id = `widget-${widget.id}`;
    content.appendChild(host);
    this.mountWidgetFrame(host, widget);
  }

  private mountWidgetFrame(container: HTMLElement, widget: BoardWidgetRes): void {
    container.innerHTML = '';
    const existingRef = this.widgetFrameRefs.get(widget.id!);
    if (existingRef) {
      this.appRef.detachView(existingRef.hostView);
      existingRef.destroy();
    }

    const componentRef = createComponent(WidgetFrameComponent, {
      environmentInjector: this.environmentInjector
    });

    componentRef.setInput('widget', widget);
    componentRef.setInput('editable', false);
    componentRef.setInput('editMode', false);
    componentRef.setInput('loading', false);
    componentRef.setInput('error', null);

    this.appRef.attachView(componentRef.hostView);
    componentRef.changeDetectorRef.detectChanges();
    const hostElement = (componentRef.hostView as any).rootNodes[0] as HTMLElement;
    hostElement.classList.add('h-full');
    container.appendChild(hostElement);
    this.widgetFrameRefs.set(widget.id!, componentRef);
  }

  private clearWidgetFrames(): void {
    this.widgetFrameRefs.forEach(ref => {
      this.appRef.detachView(ref.hostView);
      ref.destroy();
    });
    this.widgetFrameRefs.clear();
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
