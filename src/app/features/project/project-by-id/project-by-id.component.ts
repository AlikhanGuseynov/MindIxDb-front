import {ChangeDetectionStrategy, Component, computed, OnInit, signal, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule, NgForm} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';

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
import {Paginator} from 'primeng/paginator';

import {ProjectChat, ProjectScript} from '../models/project.model';
import {Textarea} from 'primeng/textarea';
import {SelectButton} from 'primeng/selectbutton';
import {Password} from 'primeng/password';
import {ProjectService} from '@api/project/project.service';
import {catchError, EMPTY, finalize, switchMap, take, tap} from 'rxjs';
import {ProjectRes} from '@api/project/models/project.res';
import {AvatarGroup} from 'primeng/avatargroup';
import {Avatar} from 'primeng/avatar';
import {Tooltip} from 'primeng/tooltip';
import {TableSchema} from '@api/data-base/models/table-schema';
import {CreateDatabaseReq} from '@api/data-base/models/create-database.req';
import {Select} from 'primeng/select';
import {DataBaseService} from '@api/data-base/data-base.service';
import {DatabaseTypeEnum} from '@shared/enums/database-type.enum';
import {DatabaseRes} from '@api/data-base/models/database.res';
import {ChatService} from '@api/chat/chat.service';
import {ProjectScriptsPageComponent} from '../../scripts/pages/project-scripts-page/project-scripts-page.component';
import {CreateProjectReq} from '@api/project/models/create-project.req';
import {BoardsTabComponent} from '../../boards/components/boards-tab/boards-tab.component';
import {SubscriptionsListPageComponent} from '../../subscriptions/pages/subscriptions-list-page/subscriptions-list-page.component';
import {DataBaseListItemRes} from '@api/data-base/models/data-base-list-item.res';
import {ChatRes} from '@api/chat/models/chat.res';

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
    Tooltip,
    Select,
    RouterLink,
    ProjectScriptsPageComponent,
    BoardsTabComponent,
    SubscriptionsListPageComponent,
    Paginator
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
  chats = signal<ChatRes[]>([]);
  chatsPage = signal(1);
  chatsLimit = signal(10);
  chatsTotal = signal(0);
  chatsLoading = signal(false);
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
      value: table.id
    }));
  });
  stateOptions: any[] = [
    {label: 'Базы данных', value: 'data-base'},
    {label: 'Скрипты', value: 'scripts'},
    {label: 'AI-чаты', value: 'chats'},
    {label: 'Борды', value: 'boards'},
    {label: 'Подписки', value: 'subscriptions'},
    {label: 'Участники', value: 'members'},
  ];
  value: string = 'data-base';
  private readonly tabValues = new Set(this.stateOptions.map(option => option.value));

  showDbDialog = signal(false);
  showEditProjectDialog = signal(false);
  updateProjectLoading = signal(false);
  createDatabaseParams = new CreateDatabaseReq();
  editProjectParams = new CreateProjectReq();

  dbTypes = [
    {label: 'PostgreSQL', value: DatabaseTypeEnum.PostgreSql},
    {label: 'MySQL', value: DatabaseTypeEnum.MySql},
    {label: 'Mssql', value: DatabaseTypeEnum.Mssql},
  ];
  testConnectionLoading = signal<boolean>(false)
  connectionLoading = signal<boolean>(false)
  testConnectionResult = signal<boolean | null>(null)
  @ViewChild('createDatabaseForm') createDatabaseForm!: NgForm;
  dataBaseList = signal<DataBaseListItemRes[]>([])
  projectLoading = signal<boolean>(true);
  dataBaseLoading = signal<boolean>(true);
  readonly skeletonItems = [1, 2, 3, 4, 5];
  // private projectServiceSome = signal(new ProjectServiceSome());



  constructor(
    private route: ActivatedRoute,
    private _router: Router,
    private projectService: ProjectService,
    private dataBaseService: DataBaseService,
    private chatService: ChatService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {
    this.createDatabaseParams = {
      databaseName: 'northwind',
      host: 'localhost',
      name: 'name',
      password: 'admin',
      port: 5432,
      type: DatabaseTypeEnum.PostgreSql,
      username: 'postgres'
    }
  }

  ngOnInit() {
    const projectId = this.route.snapshot.paramMap.get('projectId') || '';
    const fragment = this.route.snapshot.fragment;
    if (fragment && this.tabValues.has(fragment)) {
      this.value = fragment;
    }
    this.loadProjectData(projectId);
    this.loadProjectDatabases(projectId);
  }

  onTabChange(value: string): void {
    const projectId = this.route.snapshot.paramMap.get('projectId') || '';
    const orgId = this.route.snapshot.paramMap.get('orgId') || '';
    if (!this.tabValues.has(value)) {
      return;
    }
    this._router.navigate(
      ['/organization', orgId, 'project', projectId],
      {fragment: value, replaceUrl: true}
    );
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

  toggleAddDatabaseDialog() {
    this.showDbDialog.update(v => !v);
  }

  openEditProjectDialog() {
    const currentProject = this.project();
    this.editProjectParams = {
      name: currentProject.name,
      description: currentProject.description,
      organizationHash: currentProject.organizationId
    };
    this.showEditProjectDialog.set(true);
  }

  hideEditProjectDialog() {
    this.showEditProjectDialog.set(false);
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

    this.messageService.add({
      severity: 'success',
      summary: 'Ð£ÑÐ¿ÐµÑˆÐ½Ð¾',
      detail: 'Ð¡ÐºÑ€Ð¸Ð¿Ñ‚ ÑÐ¾Ð·Ð´Ð°Ð½'
    });
  }

  confirmDeleteScript(scriptId: string) {
    this.confirmationService.confirm({
      message: 'Ð’Ñ‹ ÑƒÐ²ÐµÑ€ÐµÐ½Ñ‹, Ñ‡Ñ‚Ð¾ Ñ…Ð¾Ñ‚Ð¸Ñ‚Ðµ ÑƒÐ´Ð°Ð»Ð¸Ñ‚ÑŒ ÑÑ‚Ð¾Ñ‚ ÑÐºÑ€Ð¸Ð¿Ñ‚?',
      header: 'ÐŸÐ¾Ð´Ñ‚Ð²ÐµÑ€Ð¶Ð´ÐµÐ½Ð¸Ðµ ÑƒÐ´Ð°Ð»ÐµÐ½Ð¸Ñ',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        // this.projectServiceSome().deleteScript(scriptId);
        this.scripts.update(scripts => scripts.filter(s => s.id !== scriptId));
        this.messageService.add({
          severity: 'success',
          summary: 'Ð£ÑÐ¿ÐµÑˆÐ½Ð¾',
          detail: 'Ð¡ÐºÑ€Ð¸Ð¿Ñ‚ ÑƒÐ´Ð°Ð»ÐµÐ½'
        });
      }
    });
  }

  confirmDeleteDatabase(databaseId: string) {
    console.log('confirmDeleteDatabase')
    this.confirmationService.confirm({
      message: 'Вы уверены, что хотите удалить эту базу данных?',
      header: 'Подтверждение удаления',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        const projectId = this.project().id;
        if (!projectId) {
          return;
        }
        this.dataBaseService.delete(projectId, databaseId)
          .pipe(
            take(1),
            switchMap(() => this.dataBaseService.list(projectId)),
            tap((res: DataBaseListItemRes[]) => {
              this.dataBaseList.set(res);
              this.messageService.add({
                severity: 'success',
                summary: 'Успешно',
                detail: 'База данных удалена'
              });
            }),
            catchError(() => {
              this.messageService.add({
                severity: 'error',
                summary: 'Ошибка',
                detail: 'Не удалось удалить базу данных'
              });
              return EMPTY;
            })
          )
          .subscribe();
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
    this.createDatabaseForm.reset();
    this.showDbDialog.set(false);
  }

  connectDatabase() {
    const projectId = this.project().id;
    if (!projectId) {
      return;
    }
    this.connectionLoading.set(true);
    this.dataBaseService.create(projectId, this.createDatabaseParams)
      .pipe(
        take(1),
        switchMap(() => this.dataBaseService.list(projectId)),
        tap((res: DataBaseListItemRes[]) => {
          this.dataBaseList.set(res);
          this.hideDbDialog();
          this.messageService.add({
            severity: 'success',
            summary: 'Ð£ÑÐ¿ÐµÑˆÐ½Ð¾',
            detail: 'Ð‘Ð°Ð·Ð° Ð´Ð°Ð½Ð½Ñ‹Ñ… ÑÐ¾Ð·Ð´Ð°Ð½Ð°'
          });
        }),
        catchError(() => {
          this.messageService.add({
            severity: 'error',
            summary: 'ÐžÑˆÐ¸Ð±ÐºÐ°',
            detail: 'ÐÐµ ÑƒÐ´Ð°Ð»Ð¾ÑÑŒ ÑÐ¾Ð·Ð´Ð°Ñ‚ÑŒ Ð±Ð°Ð·Ñƒ Ð´Ð°Ð½Ð½Ñ‹Ñ…'
          });
          return EMPTY;
        }),
        finalize(() => this.connectionLoading.set(false))
      )
      .subscribe()
  }

  updateProjectInfo() {
    const projectId = this.project().id;
    if (!projectId) return;
    this.updateProjectLoading.set(true);
    this.projectService.update(projectId, this.editProjectParams)
      .pipe(
        take(1),
        tap(() => {
          this.project.update(prev => ({
            ...prev,
            name: this.editProjectParams.name,
            description: this.editProjectParams.description,
          }));
          this.hideEditProjectDialog();
          this.messageService.add({
            severity: 'success',
            summary: 'Saved',
            detail: 'Project details updated.'
          });
        }),
        finalize(() => this.updateProjectLoading.set(false))
      )
      .subscribe({
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Unable to update project details.'
          });
        }
      });
  }

  loadProjectData(projectId: string) {
    this.projectLoading.set(true);
    this.projectService.getById(projectId)
      .pipe(
        take(1),
        tap((res: ProjectRes) => {
          this.project.set(res);
          this.loadChats();
        }),
        finalize(() => this.projectLoading.set(false))
      )
      .subscribe()
  }

  loadProjectDatabases(projectId: string) {
    this.dataBaseLoading.set(true);
    this.dataBaseService.list(projectId)
      .pipe(
        take(1),
        tap((res: DataBaseListItemRes[]) => {
          this.dataBaseList.set(res)
        }),
        finalize(() => this.dataBaseLoading.set(false))
      )
      .subscribe()
  }

  testConnection() {
    this.testConnectionLoading.set(true);
    this.dataBaseService.testConnection(this.createDatabaseParams)
      .pipe(
        take(1),
        tap(() => this.testConnectionResult.set(true)),
        finalize(() => this.testConnectionLoading.set(false))
      )
      .subscribe({
        error: () => this.testConnectionResult.set(false)
      })
  }

  getTableTooltip(database: DatabaseRes) {
    return database.tables?.map(i => i.name).filter(Boolean).join(', ');
  }

  initChat(databaseId: string | null) {
    if (!databaseId || !this.project().id) {
      return;
    }
    this.chatService.createChat({projectId: this.project().id, databaseId})
      .pipe(
        take(1),
        tap((res: { chatId: string }) => {
          this._router.navigate(['/chat', res.chatId], {
            queryParams: { projectId: this.project().id }
          });
        })
      )
      .subscribe()
  }

  loadChats() {
    const organizationId = this.project().organizationId;
    const projectId = this.project().id;

    if (!organizationId) {
      return;
    }

    this.chatsLoading.set(true);
    this.chatService.getByOrganization(organizationId, {
      page: this.chatsPage(),
      limit: this.chatsLimit(),
      projectId: projectId
    })
      .pipe(
        take(1),
        tap((chats: ChatRes[]) => {
          this.chats.set(chats);
          // API Ð½Ðµ Ð²Ð¾Ð·Ð²Ñ€Ð°Ñ‰Ð°ÐµÑ‚ total, Ð¿Ð¾ÑÑ‚Ð¾Ð¼Ñƒ Ð¸ÑÐ¿Ð¾Ð»ÑŒÐ·ÑƒÐµÐ¼ Ð´Ð»Ð¸Ð½Ñƒ Ð¼Ð°ÑÑÐ¸Ð²Ð°
          this.chatsTotal.set(chats.length);
        }),
        finalize(() => this.chatsLoading.set(false))
      )
      .subscribe({
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'ÐžÑˆÐ¸Ð±ÐºÐ°',
            detail: 'ÐÐµ ÑƒÐ´Ð°Ð»Ð¾ÑÑŒ Ð·Ð°Ð³Ñ€ÑƒÐ·Ð¸Ñ‚ÑŒ ÑÐ¿Ð¸ÑÐ¾Ðº Ñ‡Ð°Ñ‚Ð¾Ð²'
          });
        }
      });
  }

  onChatPageChange(event: any) {
    this.chatsPage.set(event.page + 1);
    this.chatsLimit.set(event.rows);
    this.loadChats();
  }

  navigateToChat(chatId: string) {
    this._router.navigate(['/chat', chatId]);
  }

  getAccessTypeBadgeClass(accessType: number): string {
    switch (accessType) {
      case 0:
        return 'bg-red-100 text-red-800';
      case 1:
        return 'bg-yellow-100 text-yellow-800';
      case 2:
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getAccessTypeLabel(accessType: number): string {
    switch (accessType) {
      case 0:
        return 'Private';
      case 1:
        return 'Shared';
      case 2:
        return 'Public';
      default:
        return 'Unknown';
    }
  }
}


