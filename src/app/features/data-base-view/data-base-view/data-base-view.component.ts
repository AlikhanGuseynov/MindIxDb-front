import { Component, OnInit, AfterViewInit, ChangeDetectionStrategy, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';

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
})
export class DataBaseViewComponent implements OnInit, AfterViewInit {
  @ViewChild('drawflowContainer', { static: true }) drawflowContainer!: ElementRef;

  private messageService = signal(new MessageService());

  selectedNode = signal<WorkflowNode | null>(null);


  nodeTypes = [
    { label: 'Начало процесса', value: 'start' },
    { label: 'Условие', value: 'condition' },
    { label: 'Действие', value: 'action' },
    { label: 'SQL запрос', value: 'sql' },
    { label: 'HTTP запрос', value: 'http' },
    { label: 'Отправка email', value: 'email' },
    { label: 'Задержка', value: 'delay' },
    { label: 'Завершение', value: 'end' }
  ];

  ngOnInit() {
    // Component initialization
  }

  ngAfterViewInit() {
    // TODO: Инициализация Drawflow внутри #drawflowContainer
    // const editor = new Drawflow(this.drawflowContainer.nativeElement);
    // editor.start();

    console.log('Drawflow container ready:', this.drawflowContainer.nativeElement);
  }

  saveWorkflow() {
    // TODO: Сохранить текущий workflow
    console.log('Saving workflow');

    this.messageService().add({
      severity: 'success',
      summary: 'Сохранено',
      detail: 'Сценарий сохранен'
    });
  }

  saveNodeChanges() {
    const node = this.selectedNode();
    if (node) {
      // TODO: Обновить узел в Drawflow
      console.log('Saving node changes:', node);

      this.messageService().add({
        severity: 'success',
        summary: 'Обновлено',
        detail: 'Изменения узла сохранены'
      });
    }
  }

}
