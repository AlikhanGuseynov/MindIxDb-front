import {ChangeDetectionStrategy, Component, OnInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormBuilder, FormsModule, NgForm, ReactiveFormsModule} from '@angular/forms';

// PrimeNG Imports
import {CardModule} from 'primeng/card';
import {ButtonModule} from 'primeng/button';
import {TableModule} from 'primeng/table';
import {DialogModule} from 'primeng/dialog';
import {DropdownModule} from 'primeng/dropdown';
import {AccordionModule} from 'primeng/accordion';
import {TabViewModule} from 'primeng/tabview';
import {AvatarModule} from 'primeng/avatar';
import {AvatarGroupModule} from 'primeng/avatargroup';
import {InputTextModule} from 'primeng/inputtext';
import {TagModule} from 'primeng/tag';
import {DividerModule} from 'primeng/divider';
import {OrganizationService} from '@api/organization/organization.service';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {finalize, take, tap} from 'rxjs';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {OrganizationByIdHeaderComponent} from '../organization-by-id-header/organization-by-id-header.component';
import {ProjectService} from '@api/project/project.service';
import {ProjectRes, ProjectResMembers} from '@api/project/models/project.res';
import {Textarea} from 'primeng/textarea';
import {CreateProjectReq} from '@api/project/models/create-project.req';
import {Tooltip} from 'primeng/tooltip';
import {ConfirmationService, MessageService} from 'primeng/api';
import {ConfirmDialog} from 'primeng/confirmdialog';

@Component({
  selector: 'app-organization-by-id',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    DialogModule,
    DropdownModule,
    AccordionModule,
    TabViewModule,
    AvatarModule,
    AvatarGroupModule,
    InputTextModule,
    TagModule,
    DividerModule,
    OrganizationByIdHeaderComponent,
    Textarea,
    Tooltip,
    ConfirmDialog,
    RouterLink
  ],
  providers: [ConfirmationService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './organization-by-id.component.html',
})
export class OrganizationByIdComponent implements OnInit {

  showCreateDialog = signal<boolean>(false);
  isCreating = signal<boolean>(false);
  organization = signal<OrganizationRes>(new OrganizationRes())
  projects = signal<ProjectRes[]>([])
  createProjectParams = new CreateProjectReq()

  constructor(
    private fb: FormBuilder,
    private organizationService: OrganizationService,
    private projectService: ProjectService,
    private _route: ActivatedRoute,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {
  }

  ngOnInit(): void {
    // Component initialization logic if needed
    this.loadOrgInfo();
    this.loadOrgProjects();
  }

  loadOrgInfo() {
    const id = this._route.snapshot.params['orgId'];
    this.organizationService.getById(id)
      .pipe(
        take(1),
        tap((res: OrganizationRes) => {
          this.organization.set(res)
          this.createProjectParams.organizationHash = res.id;
        })
      )
      .subscribe()
  }

  loadOrgProjects() {
    const id = this._route.snapshot.params['orgId'];
    this.projectService.getByOrganization(id)
      .pipe(
        take(1),
        tap((res: ProjectRes[]) => {
          this.projects.set(res)
        })
      )
      .subscribe()
  }


  showCreateProjectDialog(): void {
    this.showCreateDialog.set(true);
  }

  hideCreateProjectDialog(): void {
    this.showCreateDialog.set(false);
  }

  createProject(form: NgForm): void {
    if (form.invalid) return;
    this.isCreating.set(true);
    this.projectService.create(this.createProjectParams)
      .pipe(
        take(1),
        tap((res: ProjectRes) => {
          this.showCreateDialog.set(false);
          this.projects.update(prev => [...prev, res]);
          form.reset();
        }),
        finalize(() => {
          this.isCreating.set(false);
        })
      )
      .subscribe()

  }

  getStatusLabel(status: string): string {
    const statusMap: Record<string, string> = {
      'active': 'Активный',
      'inactive': 'Неактивный',
      'draft': 'Черновик'
    };
    return statusMap[status] || status;
  }

  getStatusSeverity(status: string): string {
    const severityMap: Record<string, string> = {
      'active': 'success',
      'inactive': 'danger',
      'draft': 'warning'
    };
    return severityMap[status] || 'info';
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getAvatarColor(name: string): string {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  trackByProjectId(project: ProjectRes): string {
    return project.id;
  }

  trackByMemberId(index: number, member: ProjectResMembers): string {
    return member.userId;
  }

  deleteProject(projectId: string): void {
    this.projectService.delete(projectId)
      .pipe(
        take(1),
        tap(() => {
          this.projects.update(prev => {
            return prev.filter((p) => p.id !== projectId);
          })

          this.messageService.add({
            severity: 'info',
            summary: 'Confirmed',
            detail: 'Project was deleted.',
            life: 3000
          })
        })
      )
      .subscribe()
  }

  confirmDelete(event: Event, projectId: string) {
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: 'Do you want to delete this record?',
      header: 'Danger Zone',
      icon: 'pi pi-info-circle',
      rejectLabel: 'Cancel',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Delete',
        severity: 'danger',
      },
      accept: () => this.deleteProject(projectId),
    });
  }
}
