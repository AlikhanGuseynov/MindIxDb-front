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
import {take, tap} from 'rxjs';
import {TableSchema} from '@api/data-base/models/table-schema';
import {Textarea} from 'primeng/textarea';

interface WorkflowNode {
  id: string;
  name: string;
  type: string;
  parameters: string;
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
    Textarea
  ],
  providers: [MessageService],
  templateUrl: './data-base-view.component.html',
  styleUrls: ['./data-base-view.component.scss']
})
export class DataBaseViewComponent implements OnInit, AfterViewInit {
  @ViewChild('drawflowContainer', {static: true}) drawflowContainer!: ElementRef;
  selectedNode = signal<DrawflowNode | null>(null);
  editor!: Drawflow;
  orgId = '';
  projectId = '';
  dataBaseId = '';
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
    this.dataBaseService.getSchema(this.projectId, this.dataBaseId)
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

  saveWorkflow() {
    this.messageService().add({
      severity: 'success',
      summary: 'Сохранено',
      detail: 'Сценарий сохранен'
    });
  }

  saveNodeChanges() {
    const node = this.selectedNode();
    if (node) {
      this.messageService().add({
        severity: 'success',
        summary: 'Обновлено',
        detail: 'Изменения узла сохранены'
      });
    }
  }

  subOnDrawFlowChanges() {
    this.editor.on('nodeSelected', (e: number) => {
      this.selectedNode.set(this.editor.getNodeFromId(e))
    })
  }


}
