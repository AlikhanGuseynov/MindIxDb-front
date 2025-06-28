import {ChangeDetectionStrategy, Component, computed, OnInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute} from '@angular/router';

// PrimeNG imports
import {TableModule} from 'primeng/table';
import {TabViewModule} from 'primeng/tabview';
import {ButtonModule} from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ToastModule} from 'primeng/toast';
import {ConfirmDialogModule} from 'primeng/confirmdialog';
import {SkeletonModule} from 'primeng/skeleton';
import {ConfirmationService, MessageService} from 'primeng/api';

import {ProjectServiceSome} from '../services/project.service';
import {ProjectChat, ProjectScript} from '../models/project.model';
import {Textarea} from 'primeng/textarea';
import {SelectButton} from 'primeng/selectbutton';
import {Password} from 'primeng/password';
import {ProjectService} from '@api/project/project.service';
import {take, tap} from 'rxjs';
import {ProjectRes} from '@api/project/models/project.res';
import {AvatarGroup} from 'primeng/avatargroup';
import {Avatar} from 'primeng/avatar';
import {Tooltip} from 'primeng/tooltip';
import {TableSchema} from '@api/data-base/models/table-schema';

@Component({
  selector: 'app-project-by-id',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    TabViewModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    ToastModule,
    ConfirmDialogModule,
    SkeletonModule,
    Textarea,
    SelectButton,
    Password,
    AvatarGroup,
    Avatar,
    Tooltip
  ],
  templateUrl: './project-by-id.component.html',
  styleUrl: './project-by-id.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MessageService, ConfirmationService],
})
export class ProjectByIdComponent implements OnInit {
  project = signal<ProjectRes>(new ProjectRes());
  tables = signal<TableSchema[]>([]);
  scripts = signal<ProjectScript[]>([]);
  chats = signal<ProjectChat[]>([]);
  showScriptDialog = signal(false);
  newScript = signal({
    name: '',
    description: '',
    linkedTableId: '',
    sqlCode: 'SELECT * FROM users WHERE created_at > now() - interval \'7 days\';',
    projectId: '1',
    lastUpdate: new Date()
  });
  tableOptions = computed(() => {
    return this.tables().map(table => ({
      label: table.name,
    }));
  });
  stateOptions: any[] = [
    {label: 'Базы данных', value: 'data-base'},
    {label: 'Скрипты', value: 'scripts'},
    {label: 'AI-чаты', value: 'chats'},
    {label: 'Участники', value: 'members'},
  ];
  value: string = 'data-base';

  showDbDialog = signal(false);
  dbConnection = signal({
    type: '',
    host: 'localhost',
    port: '5432',
    username: '',
    password: '',
    database: ''
  });

  dbTypes = [
    {label: 'PostgreSQL', value: 'postgresql'},
    {label: 'MySQL', value: 'mysql'},
    {label: 'SQLite', value: 'sqlite'},
    {label: 'SQL Server', value: 'mssql'}
  ];
  private projectServiceSome = signal(new ProjectServiceSome());
  private messageService = signal(new MessageService());
  private confirmationService = signal(new ConfirmationService());

  constructor(
    private route: ActivatedRoute,
    private projectService: ProjectService
  ) {
  }

  ngOnInit() {
    const projectId = this.route.snapshot.paramMap.get('projectId') || '';
    this.loadProjectData(projectId);
  }

  showAddScriptDialog() {
    this.newScript.set({
      name: '',
      description: '',
      linkedTableId: '',
      sqlCode: 'SELECT * FROM users WHERE created_at > now() - interval \'7 days\';',
      projectId: '1',
      lastUpdate: new Date()
    });
    this.showScriptDialog.set(true);
  }

  toggleAddTableDialog() {
    this.showDbDialog.update(v => !v);
  }

  hideScriptDialog() {
    this.showScriptDialog.set(false);
  }

  createScript() {
    const script = this.newScript();
    // const linkedTable = this.tables().find(t => t.id === script.linkedTableId);
    //
    // const newScript = this.projectServiceSome().addScript({
    //   ...script,
    //   linkedTableName: linkedTable?.name
    // });

    // this.scripts.update(scripts => [...scripts, newScript]);
    this.hideScriptDialog();

    this.messageService().add({
      severity: 'success',
      summary: 'Успешно',
      detail: 'Скрипт создан'
    });
  }

  confirmDeleteScript(scriptId: string) {
    this.confirmationService().confirm({
      message: 'Вы уверены, что хотите удалить этот скрипт?',
      header: 'Подтверждение удаления',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.projectServiceSome().deleteScript(scriptId);
        this.scripts.update(scripts => scripts.filter(s => s.id !== scriptId));
        this.messageService().add({
          severity: 'success',
          summary: 'Успешно',
          detail: 'Скрипт удален'
        });
      }
    });
  }

  confirmDeleteTable(tableId: string) {
    this.confirmationService().confirm({
      message: 'Вы уверены, что хотите удалить эту таблицу?',
      header: 'Подтверждение удаления',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        // this.tables.update(tables => tables.filter(t => t.id !== tableId));
        this.messageService().add({
          severity: 'success',
          summary: 'Успешно',
          detail: 'Таблица удалена'
        });
      }
    });
  }

  getAccessTypeClass(accessType: string): string {
    switch (accessType) {
      case 'Private':
        return 'bg-red-100 text-red-800';
      case 'Shared':
        return 'bg-yellow-100 text-yellow-800';
      case 'Public':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  hideDbDialog() {
    this.showDbDialog.set(false);
  }

  connectDatabase() {
    // Логика подключения к БД
    console.log('Connecting to database:', this.dbConnection());



    this.hideDbDialog();
  }

  isDbFormValid(): boolean {
    const conn = this.dbConnection();
    return !!(conn.type && conn.host && conn.username && conn.database);
  }

  loadProjectData(projectId: string) {
    console.log(projectId)
    this.projectService.getById(projectId)
      .pipe(
        take(1),
        tap((res: ProjectRes) => {
          this.project.set(res)
        })
      )
      .subscribe()
  }

  openAddDialog() {

  }

  removeMember(member: any) {

  }

  getInitials(name: string) {
    return undefined;
  }
}
