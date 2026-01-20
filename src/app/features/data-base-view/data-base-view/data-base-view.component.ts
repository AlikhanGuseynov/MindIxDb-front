import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild
} from '@angular/core';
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
import {catchError, EMPTY, take, tap} from 'rxjs';
import {TableSchema} from '@api/data-base/models/table-schema';
import {Textarea} from 'primeng/textarea';
import {IconField} from 'primeng/iconfield';
import {InputIcon} from 'primeng/inputicon';
import {UpdateDraftTableReq} from '@api/data-base/models/update-draft-table.req';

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
  styleUrls: ['./data-base-view.component.scss']
})
export class DataBaseViewComponent implements OnInit, AfterViewInit {
  @ViewChild('drawflowContainer', {static: true}) drawflowContainer!: ElementRef;
  selectedNode = signal<DrawflowNodeItem | null>(null);
  editor!: Drawflow;
  orgId = '';
  projectId = '';
  dataBaseId = '';
  dbLabel = 'PostgreSQL';
  isPinned = false;
  activeTab: 'structure' | 'ai' | 'meta' = 'meta';
  columnSearch = '';
  activeColumnName = '';
  tableDescription = '';
  private messageService = signal(new MessageService());

  constructor(
    private dataBaseService: DataBaseService,
    private _route: ActivatedRoute,
    private drawFlowService: DrawFlowService,
  ) {
    this.orgId = this._route.snapshot.params['orgId'];
    this.projectId = this._route.snapshot.params['projectId'];
    this.dataBaseId = this._route.snapshot.params['dataBaseId'];
  }

  loadSchema() {
    this.dataBaseService.getDraftSchema(this.projectId, this.dataBaseId)
      .pipe(
        take(1),
        tap((res: TableSchema[]) => {
          this.editor = this.drawFlowService.initDrawFlow(this.drawflowContainer.nativeElement)
          this.drawFlowService.import(res);
          this.editor.dispatch('contextmenu', null);
          this.subOnDrawFlowChanges()
        })
      )
      .subscribe()
  }

  ngOnInit() {
    this.loadSchema()
  }

  ngAfterViewInit() {
  }

  get columnsCount(): number {
    return this.getSelectedColumns().length;
  }

  get relationsCount(): number {
    return this.incomingRelations().length + this.outgoingRelations().length;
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

  focusNode(nodeId: string) {
    if (!this.editor) {
      return;
    }
    const node = this.editor.getNodeFromId(nodeId);
    if (node) {
      this.selectedNode.set(node);
    }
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
    this.editor.on('nodeSelected', (e: number) => {
      console.log(this.editor.getNodeFromId(e))
      this.selectedNode.set(this.editor.getNodeFromId(e))
    })
  }

  private getSelectedColumns(): ColumnInfo[] {
    const node = this.selectedNode();
    const columns = node?.data?.table.columns;
    if (Array.isArray(columns)) {
      return columns as ColumnInfo[];
    }
    return [];
  }

  private getSelectedRelations(): {incoming: RelationInfo[]; outgoing: RelationInfo[]} {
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


}
