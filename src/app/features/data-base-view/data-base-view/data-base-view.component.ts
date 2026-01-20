import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild
} from '@angular/core';
import {animate, style, transition, trigger} from '@angular/animations';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import Drawflow, {DrawflowNode} from 'drawflow';
// PrimeNG imports
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ToastModule} from 'primeng/toast';
import {CardModule} from 'primeng/card';
import {MessageService} from 'primeng/api';
import {DrawFlowService} from '../services/draw-flow.service';
import {DataBaseService} from '@api/data-base/data-base.service';
import {ActivatedRoute} from '@angular/router';
import {catchError, EMPTY, Subscription, take, tap} from 'rxjs';
import {TableSchema} from '@api/data-base/models/table-schema';
import {Textarea} from 'primeng/textarea';
import {IconField} from 'primeng/iconfield';
import {InputIcon} from 'primeng/inputicon';
import {UpdateDraftTableReq} from '@api/data-base/models/update-draft-table.req';
import {HeaderService} from '@shared/service/header.service';

interface WorkflowNode {
  id: string;
  name: string;
  type: string;
  parameters: string;
}

interface ColumnInfo {
  name: string;
  type: string;
  isPk?: boolean;
  isFk?: boolean;
  ref?: string;
}

interface RelationInfo {
  id: string;
  fromTableId: string;
  toTableId: string;
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
}

interface DrawflowNodeItem extends DrawflowNode {
  data: {
    table: TableSchema
  }
}

@Component({
  selector: 'app-data-base-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    ToastModule,
    CardModule,
    Textarea,
    IconField,
    InputIcon
  ],
  providers: [MessageService],
  templateUrl: './data-base-view.component.html',
  styleUrls: ['./data-base-view.component.scss'],
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({
          transform: 'translateX(100%)',
          opacity: 0
        }),
        animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', style({
          transform: 'translateX(0)',
          opacity: 1
        }))
      ]),
      transition(':leave', [
        animate('250ms cubic-bezier(0.4, 0, 1, 1)', style({
          transform: 'translateX(100%)',
          opacity: 0
        }))
      ])
    ])
  ]
})
export class DataBaseViewComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('drawflowContainer', {static: true}) drawflowContainer!: ElementRef;
  selectedNode = signal<DrawflowNodeItem | null>(null);
  editor: Drawflow | null = null;
  orgId = '';
  projectId = '';
  dataBaseId = '';
  dbLabel = 'PostgreSQL';
  isPinned = false;
  activeTab: 'structure' | 'ai' | 'meta' = 'meta';
  columnSearch = '';
  activeColumnName = '';
  private messageService = signal(new MessageService());
  private headerService = inject(HeaderService);
  private headerActionSubscription?: Subscription;
  private isEditMode = signal<boolean>(false);

  constructor(
    private dataBaseService: DataBaseService,
    private _route: ActivatedRoute,
    private drawFlowService: DrawFlowService,
  ) {
    this.orgId = this._route.snapshot.params['orgId'];
    this.projectId = this._route.snapshot.params['projectId'];
    this.dataBaseId = this._route.snapshot.params['dataBaseId'];
  }

  get columnsCount(): number {
    return this.getSelectedColumns().length;
  }

  get relationsCount(): number {
    return this.incomingRelations().length + this.outgoingRelations().length;
  }

  loadPublishedSchema() {
    this.dataBaseService.getSchema(this.projectId, this.dataBaseId)
      .pipe(
        take(1),
        tap((res: TableSchema[]) => {
          this.drawFlowService.refresh(res);
        })
      )
      .subscribe()
  }

  loadDraftSchema() {
    this.dataBaseService.getDraftSchema(this.projectId, this.dataBaseId)
      .pipe(
        take(1),
        tap((res: TableSchema[]) => {
          this.drawFlowService.refresh(res);
        })
      )
      .subscribe()
  }

  ngOnInit() {
    this.setupHeader();
    this.subscribeToHeaderActions();
  }

  ngAfterViewInit() {
    // Инициализируем Drawflow один раз после того, как View готов
    this.editor = this.drawFlowService.initDrawFlow(this.drawflowContainer.nativeElement);
    this.editor.dispatch('contextmenu', null);
    this.subOnDrawFlowChanges();

    // Загружаем схему после инициализации
    this.loadPublishedSchema();
  }

  togglePin() {
    this.isPinned = !this.isPinned;
  }


  filteredColumns(): ColumnInfo[] {
    const query = this.columnSearch.trim().toLowerCase();
    const columns = this.getSelectedColumns().filter((col) => {
      if (!query) {
        return true;
      }
      return col.name.toLowerCase().includes(query) || col.type.toLowerCase().includes(query);
    });
    return columns.sort((a, b) => a.name.localeCompare(b.name));
  }

  selectColumn(col: ColumnInfo) {
    this.activeColumnName = col.name;
  }

  incomingRelations(): RelationInfo[] {
    return this.getSelectedRelations().incoming;
  }

  outgoingRelations(): RelationInfo[] {
    return this.getSelectedRelations().outgoing;
  }

  aiGenerateSql() {
    this.showToast('info', 'AI', 'SQL generation stub');
  }

  aiExplain() {
    this.showToast('info', 'AI', 'Explain stub');
  }

  aiSuggestMetrics() {
    this.showToast('info', 'AI', 'Suggest metrics stub');
  }

  saveWorkflow() {
    this.messageService().add({
      severity: 'success',
      summary: 'Сохранено',
      detail: 'Сценарий сохранен'
    });
  }

  saveNodeChanges() {
    const node = this.selectedNode();
    if (!node?.data?.table) {
      return;
    }

    const table = node.data.table;
    const req = new UpdateDraftTableReq();
    req.displayName = table.displayName;
    req.description = table.description;

    this.dataBaseService.updateDraftTable(this.projectId, this.dataBaseId, table.id, req)
      .pipe(
        take(1),
        tap(() => {
          this.messageService().add({
            severity: 'success',
            summary: 'Обновлено',
            detail: 'Изменения таблицы сохранены'
          });
        }),
        catchError(() => {
          this.messageService().add({
            severity: 'error',
            summary: 'Ошибка',
            detail: 'Не удалось сохранить изменения'
          });
          return EMPTY;
        })
      )
      .subscribe();
  }

  subOnDrawFlowChanges() {
    this.editor!.on('nodeSelected', (e: number) => {
      this.selectedNode.set(this.editor!.getNodeFromId(e))
    })
    this.editor!.on('nodeUnselected', () => {
      this.selectedNode.set(null)
    })
  }

  ngOnDestroy(): void {
    this.headerActionSubscription?.unsubscribe();
    this.headerService.reset();
  }

  private getSelectedColumns(): ColumnInfo[] {
    const node = this.selectedNode();
    const columns = node?.data?.table.columns;
    if (Array.isArray(columns)) {
      return columns as ColumnInfo[];
    }
    return [];
  }

  private getSelectedRelations(): { incoming: RelationInfo[]; outgoing: RelationInfo[] } {
    const node = this.selectedNode();
    // const relations = node?.data?.relations;
    // if (relations && typeof relations === 'object') {
    //   return {
    //     incoming: Array.isArray(relations.incoming) ? relations.incoming as RelationInfo[] : [],
    //     outgoing: Array.isArray(relations.outgoing) ? relations.outgoing as RelationInfo[] : []
    //   };
    // }
    return {incoming: [], outgoing: []};
  }

  private copyToClipboard(text: string) {
    const clipboard = navigator?.clipboard;
    if (clipboard?.writeText) {
      clipboard.writeText(text)
        .then(() => this.showToast('success', 'Copy', 'Copied to clipboard'))
        .catch(() => this.showToast('warn', 'Copy', 'Clipboard unavailable'));
      return;
    }
    this.showToast('warn', 'Copy', 'Clipboard unavailable');
  }

  private showToast(severity: 'success' | 'info' | 'warn' | 'error', summary: string, detail: string) {
    this.messageService().add({severity, summary, detail});
  }

  private setupHeader(): void {
    this.headerService.setConfig({
      title: 'Database View',
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          outlined: true
        },
        {
          id: 'history',
          label: 'History',
          icon: 'pi pi-history',
          severity: 'secondary',
          outlined: true
        },
      ]
    });
  }

  private subscribeToHeaderActions(): void {
    this.headerActionSubscription = this.headerService.onActionClick$
      .pipe(
        tap((actionId: string) => {
          switch (actionId) {
            case 'edit':
              this.enterEditMode();
              break;
            case 'publish':
              this.publishSchema();
              break;
            case 'draft':
              this.saveDraft();
              break;
            case 'history':
              this.showHistory();
              break;
            case 'back':
              this.exitEditMode();
              break;
          }
        })
      )
      .subscribe();
  }

  private enterEditMode(): void {
    this.isEditMode.set(true);
    this.loadDraftSchema();
    this.selectedNode.set(null);
    this.headerService.setActions([
      {
        id: 'publish',
        label: 'Publish',
        icon: 'pi pi-check',
        severity: 'success',
        outlined: false
      },
      {
        id: 'history',
        label: 'History',
        icon: 'pi pi-history',
        severity: 'secondary',
        outlined: true
      },
      {
        id: 'back',
        label: 'Back',
        icon: 'pi pi-arrow-left',
        severity: 'secondary',
        outlined: true
      }
    ]);
  }

  private exitEditMode(): void {
    this.isEditMode.set(false);
    this.loadPublishedSchema();
    this.selectedNode.set(null);
    this.setupHeader();
  }

  private publishSchema(): void {
    this.showToast('info', 'Publish', 'Публикация схемы...');
    // TODO: Реализовать логику публикации
  }

  private saveDraft(): void {
    this.showToast('info', 'Draft', 'Сохранение черновика...');
    // TODO: Реализовать логику сохранения черновика
  }

  private showHistory(): void {
    this.showToast('info', 'History', 'Показ истории изменений...');
    // TODO: Реализовать логику показа истории
  }
}
