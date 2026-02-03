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
import Drawflow, {ConnectionEvent, DrawflowNode} from 'drawflow';
// PrimeNG imports
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ToastModule} from 'primeng/toast';
import {CardModule} from 'primeng/card';
import {TimelineModule} from 'primeng/timeline';
import {MessageService} from 'primeng/api';
import {DrawFlowService} from '../services/draw-flow.service';
import {DataBaseService} from '@api/data-base/data-base.service';
import {ActivatedRoute, Router} from '@angular/router';
import {catchError, EMPTY, finalize, Subscription, take, tap} from 'rxjs';
import {TableSchema} from '@api/data-base/models/table-schema';
import {Textarea} from 'primeng/textarea';
import {IconField} from 'primeng/iconfield';
import {InputIcon} from 'primeng/inputicon';
import {UpdateDraftTableReq} from '@api/data-base/models/update-draft-table.req';
import {UpdateDraftColumnReq} from '@api/data-base/models/update-draft-column.req';
import {ColumnSchema} from '@api/data-base/models/column-schema';
import {HeaderService} from '@shared/service/header.service';
import {AddColumnReferenceReq} from '@api/data-base/models/add-column-reference.req';
import {ChangeHistoryRes} from '@api/data-base/models/сhange-history.res';
import {PublishSchemaReq} from '@api/data-base/models/publish-schema.req';
import {SchemaPublishedVersionRes} from '@api/data-base/models/schema-published-version.res';
import {RestoreDraftReq} from '@api/data-base/models/restore-draft.req';
import {RestorePublishedReq} from '@api/data-base/models/restore-published.req';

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

interface ConnectionReferencePayload {
  fkTableId: number;
  fkColumnId: number;
  referenceTableId: number;
  referenceColumnId: number;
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
    TimelineModule,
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
  private _router = inject(Router);
  private headerActionSubscription?: Subscription;
  isEditMode = signal<boolean>(false);
  isHistoryOpen = signal<boolean>(false);
  isHistoryLoading = signal<boolean>(false);
  historyError = signal<string | null>(null);
  historyItems = signal<ChangeHistoryRes[]>([]);
  schemaVersions = signal<SchemaPublishedVersionRes[]>([]);
  isPublishDialogVisible = signal<boolean>(false);
  publishComment = signal<string>('');
  editingColumnId = signal<number | null>(null);
  editingColumnDisplayName = signal<string>('');
  editingColumnDescription = signal<string>('');
  restoringDraftId = signal<number | null>(null);
  restoringVersionNumber = signal<number | null>(null);
  isRestoreDialogVisible = signal<boolean>(false);
  restoreTargetDraft = signal<ChangeHistoryRes | null>(null);
  restoreTargetVersion = signal<SchemaPublishedVersionRes | null>(null);
  restoreComment = signal<string>('');
  private suppressConnectionEvents = false;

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
          this.suppressConnectionEvents = true;
          try {
            this.drawFlowService.refresh(res);
          } finally {
            this.suppressConnectionEvents = false;
          }
        })
      )
      .subscribe()
  }

  loadDraftSchema() {
    this.dataBaseService.getDraftSchema(this.projectId, this.dataBaseId)
      .pipe(
        take(1),
        tap((res: TableSchema[]) => {
          this.suppressConnectionEvents = true;
          try {
            this.drawFlowService.refresh(res);
          } finally {
            this.suppressConnectionEvents = false;
          }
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

  startColumnEdit(col: ColumnSchema): void {
    this.editingColumnId.set(col.id);
    this.editingColumnDisplayName.set(col.displayName || '');
    this.editingColumnDescription.set(col.description || '');
  }

  cancelColumnEdit(): void {
    this.editingColumnId.set(null);
    this.editingColumnDisplayName.set('');
    this.editingColumnDescription.set('');
  }

  saveColumnChanges(): void {
    const node = this.selectedNode();
    const columnId = this.editingColumnId();
    if (!node?.data?.table || columnId === null) {
      return;
    }

    const tableId = node.data.table.id;
    const req = new UpdateDraftColumnReq();
    req.displayName = this.editingColumnDisplayName().trim() || null;
    req.description = this.editingColumnDescription().trim() || null;

    this.dataBaseService.updateDraftColumn(this.projectId, this.dataBaseId, tableId, columnId, req)
      .pipe(
        take(1),
        tap(() => {
          const column = node.data.table.columns.find(c => c.id === columnId);
          if (column) {
            column.displayName = req.displayName || '';
            column.description = req.description || '';
          }
          // Обновляем HTML ноды в Drawflow
          this.drawFlowService.updateNodeHtml(node.id, node.data.table);
          this.cancelColumnEdit();
          this.showToast('success', 'Обновлено', 'Изменения колонки сохранены');
        }),
        catchError(() => {
          this.showToast('error', 'Ошибка', 'Не удалось сохранить изменения колонки');
          return EMPTY;
        })
      )
      .subscribe();
  }

  getTableColumns(): ColumnSchema[] {
    const node = this.selectedNode();
    if (!node?.data?.table?.columns) {
      return [];
    }
    const query = this.columnSearch.trim().toLowerCase();
    let columns = node.data.table.columns;
    if (query) {
      columns = columns.filter(col =>
        col.name.toLowerCase().includes(query) ||
        col.type.toLowerCase().includes(query) ||
        (col.displayName && col.displayName.toLowerCase().includes(query))
      );
    }
    return columns.sort((a, b) => a.name.localeCompare(b.name));
  }

  highlightColumnConnections(col: ColumnSchema): void {
    const node = this.selectedNode();
    if (!node || !this.editor) {
      return;
    }

    const nodeId = node.id;
    const container = this.drawflowContainer.nativeElement as HTMLElement;
    const allConnections = container.querySelectorAll('.connection');

    allConnections.forEach((conn: Element) => {
      const classList = conn.classList;
      const isRelated =
        (classList.contains(`node_in_node-${nodeId}`) && classList.contains(`input_${col.name}`)) ||
        (classList.contains(`node_out_node-${nodeId}`) && this.isOutputForColumn(conn, node.data.table, col.name));

      if (isRelated) {
        conn.classList.add('highlighted');
        conn.classList.remove('dimmed');
      } else {
        conn.classList.add('dimmed');
        conn.classList.remove('highlighted');
      }
    });
  }

  clearConnectionHighlights(): void {
    const container = this.drawflowContainer.nativeElement as HTMLElement;
    const allConnections = container.querySelectorAll('.connection');

    allConnections.forEach((conn: Element) => {
      conn.classList.remove('highlighted', 'dimmed');
    });
  }

  private isOutputForColumn(conn: Element, table: TableSchema, columnName: string): boolean {
    const colIndex = table.columns.findIndex(c => c.name === columnName);
    if (colIndex === -1) {
      return false;
    }
    const outputClass = `output_${colIndex + 1}`;
    return conn.classList.contains(outputClass);
  }

  subOnDrawFlowChanges() {
    this.editor!.on('nodeSelected', (e: number) => {
      console.log('nodeSelected => ', e)
      this.selectedNode.set(this.editor!.getNodeFromId(e))
    })
    this.editor!.on('nodeUnselected', () => {
      this.selectedNode.set(null)
    })

    this.editor!.on('connectionCreated', (e: ConnectionEvent) => {
      this.connectionCreatedHandler(e)
    });
    this.editor!.on('connectionRemoved', (e: ConnectionEvent) => {
      this.connectionRemovedHandler(e)
    });
  }

  connectionCreatedHandler(event: ConnectionEvent) {
    if (this.suppressConnectionEvents) {
      return;
    }
    if (!this.isEditMode()) {
      this.showToast('warn', 'Edit mode', 'Switch to edit mode to change relations');
      this.removeConnection(event);
      return;
    }
    const payload = this.getReferencePayload(event);
    if (!payload) {
      this.showToast('warn', 'Relation', 'Cannot map relation to columns');
      this.removeConnection(event);
      return;
    }
    const req = new AddColumnReferenceReq();
    req.referenceTableId = payload.referenceTableId;
    req.referenceColumnId = payload.referenceColumnId;
    this.dataBaseService.addColumnReference(
      this.projectId,
      this.dataBaseId,
      payload.fkTableId,
      payload.fkColumnId,
      req
    )
      .pipe(
        take(1),
        tap(() => {
          this.showToast('success', 'Relation', 'Relation added');
        }),
        catchError(() => {
          this.showToast('error', 'Relation', 'Failed to add relation');
          this.removeConnection(event);
          return EMPTY;
        })
      )
      .subscribe();
  };

  connectionRemovedHandler(event: ConnectionEvent) {
    if (this.suppressConnectionEvents) {
      return;
    }
    if (!this.isEditMode()) {
      this.showToast('warn', 'Edit mode', 'Switch to edit mode to change relations');
      this.restoreConnection(event);
      return;
    }
    const payload = this.getReferencePayload(event);
    if (!payload) {
      this.showToast('warn', 'Relation', 'Cannot map relation to columns');
      this.restoreConnection(event);
      return;
    }
    this.dataBaseService.deleteColumnReference(
      this.projectId,
      this.dataBaseId,
      payload.fkTableId,
      payload.fkColumnId
    )
      .pipe(
        take(1),
        tap(() => {
          this.showToast('success', 'Relation', 'Relation removed');
        }),
        catchError(() => {
          this.showToast('error', 'Relation', 'Failed to remove relation');
          this.restoreConnection(event);
          return EMPTY;
        })
      )
      .subscribe();
  };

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

  private getReferencePayload(event: ConnectionEvent): ConnectionReferencePayload | null {
    const outputId = Number(event.output_id);
    const inputId = Number(event.input_id);
    if (!Number.isFinite(outputId) || !Number.isFinite(inputId)) {
      return null;
    }
    const outputTable = this.getTableFromNodeId(outputId);
    const inputTable = this.getTableFromNodeId(inputId);
    if (!outputTable || !inputTable) {
      return null;
    }
    const outputColumn = this.getColumnByPort(outputTable, event.output_class, 'output');
    const inputColumn = this.getColumnByPort(inputTable, event.input_class, 'input');
    if (!outputColumn || !inputColumn) {
      return null;
    }
    return {
      fkTableId: inputTable.id,
      fkColumnId: inputColumn.id,
      referenceTableId: outputTable.id,
      referenceColumnId: outputColumn.id
    };
  }

  private getTableFromNodeId(nodeId: number): TableSchema | null {
    const node = this.editor?.getNodeFromId(nodeId) as DrawflowNodeItem | null;
    return node?.data?.table ?? null;
  }

  private getColumnByPort(
    table: TableSchema,
    portClass: string,
    portType: 'input' | 'output'
  ) {
    const name = this.getPortName(portClass, portType);
    if (name) {
      return table.columns.find((col) => col.name === name) ?? null;
    }
    const index = this.getPortIndex(portClass, portType);
    if (index === null) {
      return null;
    }
    return table.columns[index] ?? null;
  }

  private getPortIndex(portClass: string, portType: 'input' | 'output'): number | null {
    const prefix = `${portType}_`;
    if (!portClass?.startsWith(prefix)) {
      return null;
    }
    const rawIndex = Number(portClass.slice(prefix.length));
    if (!Number.isInteger(rawIndex) || rawIndex < 1) {
      return null;
    }
    return rawIndex - 1;
  }

  private getPortName(portClass: string, portType: 'input' | 'output'): string | null {
    const prefix = `${portType}_`;
    if (!portClass?.startsWith(prefix)) {
      return null;
    }
    const name = portClass.slice(prefix.length);
    if (!name) {
      return null;
    }
    if (Number.isFinite(Number(name))) {
      return null;
    }
    return name;
  }

  private removeConnection(event: ConnectionEvent): void {
    if (!this.editor) {
      return;
    }
    const outputId = Number(event.output_id);
    const inputId = Number(event.input_id);
    if (!Number.isFinite(outputId) || !Number.isFinite(inputId)) {
      return;
    }
    this.suppressConnectionEvents = true;
    try {
      this.editor.removeSingleConnection(outputId, inputId, event.output_class, event.input_class);
    } finally {
      this.suppressConnectionEvents = false;
    }
  }

  private restoreConnection(event: ConnectionEvent): void {
    if (!this.editor) {
      return;
    }
    const outputId = Number(event.output_id);
    const inputId = Number(event.input_id);
    if (!Number.isFinite(outputId) || !Number.isFinite(inputId)) {
      return;
    }
    this.suppressConnectionEvents = true;
    try {
      this.editor.addConnection(outputId, inputId, event.output_class, event.input_class);
    } finally {
      this.suppressConnectionEvents = false;
    }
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
          severity: 'primary',
          outlined: true
        },
        {
          id: 'history',
          label: 'History',
          severity: 'secondary',
          outlined: true
        },
        {
          id: 'back-to-project',
          label: 'Back',
          severity: 'secondary',
          outlined: false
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
            case 'back-to-project':
              this._router.navigate(['/organization', this.orgId, 'project', this.projectId]);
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
        severity: 'primary',
        outlined: false
      },
      {
        id: 'history',
        label: 'History',
        severity: 'secondary',
        outlined: true
      },
      {
        id: 'back',
        label: 'Back',
        severity: 'secondary',
        outlined: false
      },
    ]);
  }

  private exitEditMode(): void {
    this.isEditMode.set(false);
    this.loadPublishedSchema();
    this.selectedNode.set(null);
    this.isHistoryOpen.set(false);
    this.setupHeader();
  }

  private publishSchema(): void {
    this.publishComment.set('');
    this.isPublishDialogVisible.set(true);
  }

  cancelPublish(): void {
    this.isPublishDialogVisible.set(false);
    this.publishComment.set('');
  }

  confirmPublish(): void {
    const req: PublishSchemaReq = {
      comment: this.publishComment().trim() || null
    };

    this.dataBaseService.publishSchema(this.projectId, this.dataBaseId, req)
      .pipe(
        take(1),
        tap(() => {
          this.isPublishDialogVisible.set(false);
          this.publishComment.set('');
          this.showToast('success', 'Публикация', 'Схема успешно опубликована');
          this.exitEditMode();
        }),
        catchError(() => {
          this.showToast('error', 'Публикация', 'Не удалось опубликовать схему');
          return EMPTY;
        })
      )
      .subscribe();
  }

  openRestoreDraftDialog(item: ChangeHistoryRes): void {
    if (!item?.id || this.restoringDraftId() !== null) {
      return;
    }
    this.restoreTargetDraft.set(item);
    this.restoreTargetVersion.set(null);
    this.restoreComment.set('');
    this.isRestoreDialogVisible.set(true);
  }

  openRestoreVersionDialog(version: SchemaPublishedVersionRes): void {
    if (!version?.versionNumber || this.restoringVersionNumber() !== null) {
      return;
    }
    this.restoreTargetVersion.set(version);
    this.restoreTargetDraft.set(null);
    this.restoreComment.set('');
    this.isRestoreDialogVisible.set(true);
  }

  cancelRestore(): void {
    this.isRestoreDialogVisible.set(false);
    this.restoreTargetDraft.set(null);
    this.restoreTargetVersion.set(null);
    this.restoreComment.set('');
  }

  confirmRestore(): void {
    const draft = this.restoreTargetDraft();
    const version = this.restoreTargetVersion();
    if (!this.restoreComment().trim()) {
      return;
    }
    if (draft) {
      this.restoreDraftChange(draft);
      return;
    }
    if (version) {
      this.restorePublishedVersion(version);
    }
  }

  private restoreDraftChange(item: ChangeHistoryRes): void {
    if (!item?.id || this.restoringDraftId() !== null) {
      return;
    }

    const req: RestoreDraftReq = {
      targetChangeId: item.id,
      comment: this.restoreComment().trim()
    };

    this.restoringDraftId.set(item.id);
    this.isRestoreDialogVisible.set(false);
    this.dataBaseService.restoreDraft(this.projectId, this.dataBaseId, req)
      .pipe(
        take(1),
        tap(() => {
          this.showToast('success', 'Draft', 'Draft restored');
          this.loadDraftSchema();
          this.loadDraftHistory();
        }),
        catchError(() => {
          this.showToast('error', 'Draft', 'Failed to restore draft');
          return EMPTY;
        }),
        finalize(() => {
          this.restoringDraftId.set(null);
          this.restoreTargetDraft.set(null);
          this.restoreComment.set('');
        })
      )
      .subscribe();
  }

  private restorePublishedVersion(version: SchemaPublishedVersionRes): void {
    if (!version?.versionNumber || this.restoringVersionNumber() !== null) {
      return;
    }

    const req: RestorePublishedReq = {
      comment: this.restoreComment().trim()
    };

    this.restoringVersionNumber.set(version.versionNumber);
    this.isRestoreDialogVisible.set(false);
    this.dataBaseService.restoreSchemaVersion(
      this.projectId,
      this.dataBaseId,
      version.versionNumber,
      req
    )
      .pipe(
        take(1),
        tap(() => {
          this.showToast('success', 'Schema', 'Version restored');
          this.loadPublishedSchema();
          this.loadSchemaVersions();
        }),
        catchError(() => {
          this.showToast('error', 'Schema', 'Failed to restore version');
          return EMPTY;
        }),
        finalize(() => {
          this.restoringVersionNumber.set(null);
          this.restoreTargetVersion.set(null);
          this.restoreComment.set('');
        })
      )
      .subscribe();
  }

  private saveDraft(): void {
    this.showToast('info', 'Draft', 'Сохранение черновика...');
    // TODO: Реализовать логику сохранения черновика
  }

  private showHistory(): void {
    this.isHistoryOpen.set(true);
    if (this.isEditMode()) {
      this.loadDraftHistory();
    } else {
      this.loadSchemaVersions();
    }
  }

  closeHistory(): void {
    this.isHistoryOpen.set(false);
  }

  formatHistoryDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'Invalid date';
    }
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  getHistoryTitle(item: ChangeHistoryRes): string {
    if (item.reference) {
      return 'Relation change';
    }
    if (item.columnId) {
      return `Column #${item.columnId}`;
    }
    if (item.tableId) {
      return `Table #${item.tableId}`;
    }
    return `Change #${item.id}`;
  }

  getHistorySummary(item: ChangeHistoryRes): string {
    const oldValue = item.oldValue ?? 'null';
    const newValue = item.newValue ?? 'null';
    if (item.reference) {
      return `Ref: ${item.reference.referenceTableId}.${item.reference.referenceColumnId}`;
    }
    return `${oldValue} → ${newValue}`;
  }

  private loadDraftHistory(): void {
    this.isHistoryLoading.set(true);
    this.historyError.set(null);
    this.dataBaseService.loadDraftChangeHistory(this.projectId, this.dataBaseId)
      .pipe(
        take(1),
        tap((res) => {
          this.historyItems.set(res ?? []);
        }),
        catchError(() => {
          this.historyError.set('Failed to load history');
          this.historyItems.set([]);
          return EMPTY;
        }),
        finalize(() => {
          this.isHistoryLoading.set(false);
        })
      )
      .subscribe();
  }

  private loadSchemaVersions(): void {
    this.isHistoryLoading.set(true);
    this.historyError.set(null);
    this.dataBaseService.listSchemaVersions(this.projectId, this.dataBaseId)
      .pipe(
        take(1),
        tap((res) => {
          this.schemaVersions.set(res ?? []);
        }),
        catchError(() => {
          this.historyError.set('Failed to load schema versions');
          this.schemaVersions.set([]);
          return EMPTY;
        }),
        finalize(() => {
          this.isHistoryLoading.set(false);
        })
      )
      .subscribe();
  }
}
