import {ChangeDetectionStrategy, Component, OnInit} from '@angular/core';
import {CommonModule, NgClass} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';
import {DropdownModule} from 'primeng/dropdown';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {TabViewModule} from 'primeng/tabview';
import {OrganizationService} from '@api/organization/organization.service';
import {ProjectService} from '@api/project/project.service';
import {DataBaseService} from '@api/data-base/data-base.service';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {ProjectRes} from '@api/project/models/project.res';
import {DataBaseListItemRes} from '@api/data-base/models/data-base-list-item.res';
import {ChatService} from '@api/chat/chat.service';
import {ChatDraftService} from '@shared/service/chat-draft.service';
import {CurrentContextService} from '@shared/service/current-context.service';
import {NotificationService} from '@shared/service/notification.service';
import {catchError, finalize, of, take, tap} from 'rxjs';

type TemplateCategory = 'Analysis' | 'Monitoring' | 'Exploration' | 'Reporting';

interface TemplatePrompt {
  id: string;
  prompt: string;
  category: TemplateCategory;
}

interface SelectOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-main-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DropdownModule,
    ButtonModule,
    InputTextModule,
    TabViewModule,
    NgClass
  ],
  templateUrl: './main-page.component.html',
  styleUrl: './main-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MainPageComponent implements OnInit {
  organizations: OrganizationRes[] = [];
  projects: ProjectRes[] = [];
  databases: DataBaseListItemRes[] = [];

  selectedOrganizationId: string | null = null;
  selectedProjectId: string | null = null;
  selectedDatabaseId: string | null = null;

  askText = '';
  showValidation = false;
  isCreatingChat = false;
  activeTabIndex = 0;

  readonly tabs = ['All', 'Analysis', 'Monitoring', 'Exploration', 'Reporting'] as const;
  readonly quickActions = [
    'Explore schema',
    'Analyze metrics',
    'Compare periods',
    'Find anomalies',
    'Explain change',
    'Create alert'
  ];
  readonly templates: TemplatePrompt[] = [
    {
      id: 'sales-last-7-days',
      prompt: 'Show sales for last 7 days grouped by day.',
      category: 'Analysis'
    },
    {
      id: 'top-customers-30-days',
      prompt: 'Top 10 customers by revenue in the last 30 days.',
      category: 'Analysis'
    },
    {
      id: 'repeat-purchases-drop',
      prompt: 'Why did repeat purchases drop in June? Provide hypotheses and checks.',
      category: 'Monitoring'
    },
    {
      id: 'compare-week-over-week',
      prompt: 'Compare revenue this week vs previous week.',
      category: 'Reporting'
    },
    {
      id: 'orders-anomalies',
      prompt: 'Find anomalies in daily orders for last 60 days.',
      category: 'Monitoring'
    }
  ];

  constructor(
    private organizationService: OrganizationService,
    private projectService: ProjectService,
    private dataBaseService: DataBaseService,
    private chatService: ChatService,
    private chatDraftService: ChatDraftService,
    private contextService: CurrentContextService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOrganizations();
  }

  get organizationOptions(): SelectOption[] {
    return this.organizations.map(org => ({
      label: org.name,
      value: org.id
    }));
  }

  get projectOptions(): SelectOption[] {
    return this.projects.map(project => ({
      label: project.name,
      value: project.id
    }));
  }

  get databaseOptions(): SelectOption[] {
    return this.databases
      .filter((database): database is DataBaseListItemRes & { id: string } => Boolean(database.id))
      .map(database => ({
        label: database.name || 'Database',
        value: database.id
      }));
  }

  getTemplatesForTab(tab: string): TemplatePrompt[] {
    if (tab === 'All') {
      return this.templates;
    }
    return this.templates.filter(template => template.category === tab);
  }


  get contextReady(): boolean {
    return Boolean(this.selectedOrganizationId && this.selectedProjectId && this.selectedDatabaseId);
  }

  get canSend(): boolean {
    return this.contextReady && this.askText.trim().length > 0 && !this.isCreatingChat;
  }

  onOrganizationChange(orgId: string | null): void {
    this.selectedOrganizationId = orgId;
    const organization = this.organizations.find(org => org.id === orgId) || null;
    this.contextService.setOrganization(organization);
    this.resetProjectSelection();
    if (orgId) {
      this.loadProjects(orgId);
    }
  }

  onProjectChange(projectId: string | null): void {
    this.selectedProjectId = projectId;
    const project = this.projects.find(item => item.id === projectId) || null;
    this.contextService.setProject(project);
    this.resetDatabaseSelection();
    if (projectId) {
      this.loadDatabases(projectId);
    }
  }

  onDatabaseChange(databaseId: string | null): void {
    this.selectedDatabaseId = databaseId;
    const database = this.databases.find(item => item.id === databaseId) || null;
    this.contextService.setDatabase(database);
  }

  applyQuickAction(action: string): void {
    this.askText = action;
  }

  selectTemplate(template: TemplatePrompt): void {
    this.askText = template.prompt;
    this.showValidation = true;
    if (this.contextReady) {
      this.startChat(template.prompt);
    }
  }

  send(): void {
    this.showValidation = true;
    if (!this.canSend) {
      return;
    }
    this.startChat(this.askText.trim());
  }

  private loadOrganizations(): void {
    this.organizationService.list()
      .pipe(
        take(1),
        tap((organizations: OrganizationRes[]) => {
          this.organizations = organizations;
          if (organizations.length === 1) {
            this.onOrganizationChange(organizations[0].id);
          }
        }),
        catchError(() => {
          this.organizations = [];
          this.notificationService.showError('Unable to load organizations.');
          return of([] as OrganizationRes[]);
        })
      )
      .subscribe();
  }

  private loadProjects(orgId: string): void {
    this.projectService.getByOrganization(orgId)
      .pipe(
        take(1),
        tap((projects: ProjectRes[]) => {
          this.projects = projects;
          if (projects.length === 1) {
            this.onProjectChange(projects[0].id);
          }
        }),
        catchError(() => {
          this.projects = [];
          this.notificationService.showError('Unable to load projects.');
          return of([] as ProjectRes[]);
        })
      )
      .subscribe();
  }

  private loadDatabases(projectId: string): void {
    this.dataBaseService.list(projectId)
      .pipe(
        take(1),
        tap((databases: DataBaseListItemRes[]) => {
          this.databases = databases;
          if (this.databaseOptions.length === 1) {
            this.onDatabaseChange(this.databaseOptions[0].value);
          }
        }),
        catchError(() => {
          this.databases = [];
          this.notificationService.showError('Unable to load databases.');
          return of([] as DataBaseListItemRes[]);
        })
      )
      .subscribe();
  }

  private resetProjectSelection(): void {
    this.projects = [];
    this.selectedProjectId = null;
    this.contextService.setProject(null);
    this.resetDatabaseSelection();
  }

  private resetDatabaseSelection(): void {
    this.databases = [];
    this.selectedDatabaseId = null;
    this.contextService.setDatabase(null);
  }

  private startChat(prompt: string): void {
    if (!this.selectedProjectId || !this.selectedDatabaseId) {
      return;
    }

    this.isCreatingChat = true;
    this.chatDraftService.setDraft(prompt);
    this.chatService.createChat({
      projectId: this.selectedProjectId,
      databaseId: this.selectedDatabaseId
    })
      .pipe(
        take(1),
        tap(res => {
          this.router.navigate(['/chat', res.chatId]);
        }),
        catchError(() => {
          this.notificationService.showError('Unable to start a new chat.');
          return of(null);
        }),
        finalize(() => {
          this.isCreatingChat = false;
        })
      )
      .subscribe();
  }
}
