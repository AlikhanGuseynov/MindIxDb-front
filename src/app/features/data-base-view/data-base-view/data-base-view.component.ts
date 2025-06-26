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
import Drawflow from 'drawflow';
// PrimeNG imports
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ToastModule} from 'primeng/toast';
import {CardModule} from 'primeng/card';
import {MessageService} from 'primeng/api';
import {DrawFlowService} from '../services/draw-flow.service';

interface WorkflowNode {
  id: string;
  name: string;
  type: string;
  parameters: string;
}

@Component({
  selector: 'app-workflow-builder',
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
    CardModule
  ],
  providers: [MessageService],
  templateUrl: './data-base-view.component.html',
  styleUrls: ['./data-base-view.component.scss']
})
export class DataBaseViewComponent implements OnInit, AfterViewInit {
  @ViewChild('drawflowContainer', {static: true}) drawflowContainer!: ElementRef;
  selectedNode = signal<WorkflowNode | null>(null);
  editor!: Drawflow;
  private messageService = signal(new MessageService());
  private readonly drawFlowService = inject(DrawFlowService);

  ngOnInit() {
  }

  ngAfterViewInit() {
    this.editor = new Drawflow(this.drawflowContainer.nativeElement);
    this.editor.start();
    this.editor.import({
      drawflow: {
        Home: {
          data: {
            1: {
              id: 1,
              name: 'table',
              data: {
                tableName: 'users',
                columns: ['id', 'name', 'email']
              },
              class: 'table-node',
              html: `<div class="table-node-wrapper">
  <div class="header">
    <span class="title">orders</span>
    <span class="count">4 поля</span>
  </div>

  <div class="body">
    <div class="row">
      <div class="col-name">id</div>
      <div class="col-type">INT</div>
    </div>
    <div class="row">
      <div class="col-name">user_id</div>
      <div class="col-type">UUID</div>
    </div>
    <div class="row">
      <div class="col-name">created_at</div>
      <div class="col-type">TIMESTAMP</div>
    </div>
  </div>

  <!-- Порты -->
  <div class="port port--input"></div>
  <div class="port port--output"></div>
</div>
`,
              typenode: false,
              inputs: {},
              outputs: {},
              pos_x: 300,
              pos_y: 100
            }
          }
        },
      }
    });
    this.editor.import({
      drawflow: {
        Home: {
          data: {
            1: {
              id: 1,
              name: 'table',
              data: {
                tableName: 'users',
                columns: ['id', 'name', 'email']
              },
              class: 'table-node',
              html: `<div class="table-node-wrapper">
  <div class="header">
    <span class="title">orders</span>
    <span class="count">4 поля</span>
  </div>

  <div class="body">
    <div class="row">
      <div class="col-name">id</div>
      <div class="col-type">INT</div>
    </div>
    <div class="row">
      <div class="col-name">user_id</div>
      <div class="col-type">UUID</div>
    </div>
    <div class="row">
      <div class="col-name">created_at</div>
      <div class="col-type">TIMESTAMP</div>
    </div>
  </div>

  <!-- Порты -->
  <div class="port port--input"></div>
  <div class="port port--output"></div>
</div>
`,
              typenode: false,
              inputs: {},
              outputs: {},
              pos_x: 300,
              pos_y: 100
            },
            2: {
              id:2,
              name: 'table',
              data: {
                tableName: 'users',
                columns: ['id', 'name', 'email']
              },
              class: 'table-node',
              html: `<div class="table-node-wrapper">
  <div class="header">
    <span class="title">orders</span>
    <span class="count">4 поля</span>
  </div>

  <div class="body">
    <div class="row">
      <div class="col-name">id</div>
      <div class="col-type">INT</div>
    </div>
    <div class="row">
      <div class="col-name">user_id</div>
      <div class="col-type">UUID</div>
    </div>
    <div class="row">
      <div class="col-name">created_at</div>
      <div class="col-type">TIMESTAMP</div>
    </div>
  </div>

  <!-- Порты -->
  <div class="port port--input"></div>
  <div class="port port--output"></div>
</div>
`,
              typenode: false,
              inputs: {},
              outputs: {},
              pos_x: 300,
              pos_y: 100
            }
          }
        },
      }
    });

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

}
