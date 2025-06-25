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
              html: `<div class="w-[220px] rounded-xl border border-blue-200 bg-blue-50 shadow-sm text-sm text-blue-900 font-medium overflow-hidden">

  <div class="flex items-center justify-between bg-blue-100 px-3 py-2 border-b border-blue-200">
    <span class="truncate font-semibold text-sm">orders</span>
    <span class="text-xs text-blue-600">4 поля</span>
  </div>

  <div class="divide-y divide-blue-100 text-xs">
    <div class="flex items-center justify-between px-3 py-2">
      <div class="text-blue-800 truncate">id</div>
      <div class="text-gray-500">INT</div>
    </div>
    <div class="flex items-center justify-between px-3 py-2">
      <div class="text-blue-800 truncate">user_id</div>
      <div class="text-gray-500">UUID</div>
    </div>
    <div class="flex items-center justify-between px-3 py-2">
      <div class="text-blue-800 truncate">created_at</div>
      <div class="text-gray-500">TIMESTAMP</div>
    </div>
  </div>

  <!-- Порты -->
  <div class="absolute top-2 left-[-10px] w-4 h-4 rounded-full bg-blue-500 drawflow-input"></div>
  <div class="absolute top-2 right-[-10px] w-4 h-4 rounded-full bg-blue-500 drawflow-output"></div>
</div>
`,
              typenode: false,
              inputs: {},
              outputs: {},
              pos_x: 300,
              pos_y: 100
            }
          }
        }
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
