import {
  ApplicationRef,
  AfterViewInit,
  Component,
  ComponentRef,
  computed,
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
import {ActivatedRoute, Router} from '@angular/router';
import {BoardsService} from '@api/boards/boards.service';
import {BoardWidgetsService} from '@api/board-widgets/board-widgets.service';
import {BoardStateService} from '../../services/board-state.service';
import {WidgetRegistryService} from '../../services/widget-registry.service';
import {initializeWidgetRegistry} from '../../services/widget-registry.initializer';
import {UnplacedItemsPanelComponent} from '../../components/unplaced-items-panel/unplaced-items-panel.component';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {BoardWidgetType} from '@api/board-widgets/models/board-widget-type.enum';
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {InputSwitchModule} from 'primeng/inputswitch';
import {InputTextModule} from 'primeng/inputtext';
import {MessageService} from 'primeng/api';
import {FormsModule} from '@angular/forms';
import {GridStack} from 'gridstack';
import 'gridstack/dist/gridstack.min.css';
import {catchError, debounceTime, EMPTY, Subject, Subscription, tap} from 'rxjs';
import {HeaderService} from '@shared/service/header.service';
import {WidgetFrameComponent} from '../../components/widget-frame/widget-frame.component';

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
  templateUrl: './board-editor-page.component.html',
  styleUrl: './board-editor-page.component.scss'
})
export class BoardEditorPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('gridContainer') gridContainer!: ElementRef;

  private appRef = inject(ApplicationRef);
  private environmentInjector = inject(EnvironmentInjector);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private boardsService = inject(BoardsService);
  private widgetsService = inject(BoardWidgetsService);
  private widgetRegistry = inject(WidgetRegistryService);
  private messageService = inject(MessageService);
  private headerService = inject(HeaderService);
  boardState = inject(BoardStateService);

  private grid!: GridStack;
  private layoutChangeSubject = new Subject<void>();
  private widgetEditModes = new Map<string, boolean>();
  private widgetFrameRefs = new Map<string, ComponentRef<WidgetFrameComponent>>();

  showShareDialog = false;
  isPublic = false;
  publicLink = signal<string>('');
  selectedWidgetId = signal<string | null>(null);
  showDeleteDialog = false;
  deleteTargetWidget: BoardWidgetRes | null = null;
  selectedWidget = computed<BoardWidgetRes | null>(() => {
    const widgetId = this.selectedWidgetId();
    if (!widgetId) return null;
    return this.boardState.placedWidgets().find(widget => widget.id === widgetId)
      ?? this.boardState.unplacedWidgets().find(widget => widget.id === widgetId)
      ?? null;
  });

  private orgId = '';
  private projectId = '';
  private boardId = '';
  private headerActionSubscription?: Subscription;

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
    this.setupHeader();
    this.subscribeToHeaderActions();
  }

  private setupHeader(): void {
    this.headerService.setConfig({
      actions: [
        {
          id: 'back',
          label: 'Back',
          severity: 'secondary',
          outlined: false
        },
        {
          id: 'share',
          label: 'Share',
          icon: 'pi pi-share-alt',
          severity: 'primary',
          outlined: true
        }
      ]
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initializeGrid(), 100);
  }

  ngOnDestroy(): void {
    this.layoutChangeSubject.complete();
    this.grid?.destroy(false);
    this.boardState.clear();
    this.headerService.reset();
    this.headerActionSubscription?.unsubscribe();
    this.clearWidgetFrames();
  }

  private subscribeToHeaderActions(): void {
    this.headerActionSubscription = this.headerService.onActionClick$
      .pipe(
        tap((actionId: string) => {
          switch (actionId) {
            case 'back':
              this.goBack();
              break;
            case 'share':
              this.showShareDialog = true;
              break;
          }
        })
      )
      .subscribe();
  }

  private initializeGrid(): void {
    this.grid = GridStack.init({
      column: 24,
      cellHeight: 20,
      margin: 16,
      removable: false,
      animate: true,
      float: true,
      resizable: {
        handles: 'se'
      },
      draggable: {
        handle: '.widget-header',
        cancel: '.widget-menu-button, .widget-menu-button *'
      }
    }, this.gridContainer.nativeElement);

    this.grid.on('dragstop resizestop', () => {
      this.layoutChangeSubject.next();
    });

    this.renderWidgets();
  }

  private renderWidgets(): void {
    if (!this.grid) return;

    this.clearWidgetFrames();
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
    componentRef.setInput('editable', true);
    componentRef.setInput('editMode', this.widgetEditModes.get(widget.id!) ?? false);
    componentRef.setInput('loading', false);
    componentRef.setInput('error', null);

    componentRef.instance.onDelete.subscribe(() => this.deleteWidget(widget.id!));
    componentRef.instance.onEditToggle.subscribe(editMode => {
      this.widgetEditModes.set(widget.id!, editMode);
      componentRef.setInput('editMode', editMode);
    });
    componentRef.instance.onSelect.subscribe(selected => {
      if (selected.id) {
        this.selectedWidgetId.set(selected.id);
      }
    });
    componentRef.instance.onContentChange.subscribe(payload => {
      const target = this.findWidgetById(payload.widgetId);
      if (!target) return;
      const updated = {...target, textHtml: payload.textHtml};
      this.boardState.updateWidget(updated);
      componentRef.setInput('widget', updated);
    });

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

  createTextWidget(): void {
    this.widgetsService.createTextWidget(this.orgId, this.boardId, {
      title: 'Text',
      textHtml: null
    }).pipe(
      tap(widget => {
        this.boardState.setUnplacedWidgets([...this.boardState.unplacedWidgets(), widget]);
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Text widget created'
        });
      }),
      catchError(() => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to create text widget'
        });
        return EMPTY;
      })
    ).subscribe();
  }

  deleteWidget(widgetId: string): void {
    const widget = this.findWidgetById(widgetId);
    if (!widget) return;
    this.deleteTargetWidget = widget;
    this.showDeleteDialog = true;
  }

  confirmDeleteWidget(): void {
    const widgetId = this.deleteTargetWidget?.id;
    if (!widgetId) return;

    this.widgetsService.delete(this.orgId, this.boardId, widgetId).subscribe({
      next: () => {
        this.boardState.removeWidget(widgetId);
        if (this.selectedWidgetId() === widgetId) {
          this.selectedWidgetId.set(null);
        }
        const gridItem = this.grid?.getGridItems().find(item => item.gridstackNode?.id === widgetId);
        if (gridItem) {
          this.grid?.removeWidget(gridItem, false);
        }
        const frameRef = this.widgetFrameRefs.get(widgetId);
        if (frameRef) {
          this.appRef.detachView(frameRef.hostView);
          frameRef.destroy();
          this.widgetFrameRefs.delete(widgetId);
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

    this.showDeleteDialog = false;
    this.deleteTargetWidget = null;
  }

  renameWidgetTitle(widget: BoardWidgetRes, title: string | null): void {
    if (!widget.id) return;

    this.widgetsService.updateWidgetTitle(this.orgId, this.boardId, widget.id, {
      title
    }).subscribe({
      next: updated => {
        this.boardState.updateWidget(updated);
        const frameRef = this.widgetFrameRefs.get(updated.id!);
        if (frameRef) {
          frameRef.setInput('widget', updated);
        }
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update widget title'
        });
      }
    });
  }

  updateWidgetText(widget: BoardWidgetRes, textHtml: string | null): void {
    if (!widget.id || widget.type !== BoardWidgetType.Text) return;

    this.widgetsService.updateTextWidget(this.orgId, this.boardId, widget.id, {
      title: widget.title,
      textHtml
    }).subscribe({
      next: updated => {
        this.boardState.updateWidget(updated);
        const frameRef = this.widgetFrameRefs.get(updated.id!);
        if (frameRef) {
          frameRef.setInput('widget', updated);
        }
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update widget text'
        });
      }
    });
  }

  cancelDeleteWidget(): void {
    this.showDeleteDialog = false;
    this.deleteTargetWidget = null;
  }

  private findWidgetById(widgetId: string): BoardWidgetRes | null {
    return this.boardState.placedWidgets().find(widget => widget.id === widgetId)
      ?? this.boardState.unplacedWidgets().find(widget => widget.id === widgetId)
      ?? null;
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
    this.router.navigate(['/organization', orgId, 'project', this.projectId], {fragment: 'boards'}).then();
  }
}
