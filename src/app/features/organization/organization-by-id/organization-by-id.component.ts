import {ChangeDetectionStrategy, Component, OnInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule, NgForm, ReactiveFormsModule} from '@angular/forms';

// PrimeNG Imports
import {Card} from 'primeng/card';
import {Button} from 'primeng/button';
import {Dialog} from 'primeng/dialog';
import {Menu} from 'primeng/menu';
import {Avatar} from 'primeng/avatar';
import {AvatarGroup} from 'primeng/avatargroup';
import {InputText} from 'primeng/inputtext';
import {Textarea} from 'primeng/textarea';
import {Tooltip} from 'primeng/tooltip';
import {Skeleton} from 'primeng/skeleton';
import {MenuItem, MessageService} from 'primeng/api';
import {SlicePipe} from '@angular/common';
import {OrganizationService} from '@api/organization/organization.service';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {finalize, take, tap} from 'rxjs';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {OrganizationByIdHeaderComponent} from '../organization-by-id-header/organization-by-id-header.component';
import {ProjectService} from '@api/project/project.service';
import {ProjectRes, ProjectResMembers} from '@api/project/models/project.res';
import {CreateProjectReq} from '@api/project/models/create-project.req';
import {UpdateProjectReq} from '@api/project/models/update-project.req';

@Component({
  selector: 'app-organization-by-id',
  standalone: true,
  styleUrl: './organization-by-id.component.scss',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    Card,
    Button,
    Dialog,
    Avatar,
    AvatarGroup,
    InputText,
    Textarea,
    Tooltip,
    Menu,
    OrganizationByIdHeaderComponent,
    RouterLink,
    SlicePipe,
    Skeleton
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './organization-by-id.component.html',
})
export class OrganizationByIdComponent implements OnInit {

  showCreateDialog = signal<boolean>(false);
  showDeleteDialog = signal<boolean>(false);
  showEditDialog = signal<boolean>(false);
  isCreating = signal<boolean>(false);
  isDeleting = signal<boolean>(false);
  isUpdating = signal<boolean>(false);
  organization = signal<OrganizationRes>(new OrganizationRes())
  projects = signal<ProjectRes[]>([])
  createProjectParams = new CreateProjectReq()
  updateProjectParams = new UpdateProjectReq()
  selectedProjectForDelete: ProjectRes | null = null
  selectedProjectForEdit: ProjectRes | null = null
  isOrganizationLoading = signal<boolean>(true)
  isProjectsLoading = signal<boolean>(true)
  readonly skeletonItems = [1, 2, 3]

  constructor(
    private organizationService: OrganizationService,
    private projectService: ProjectService,
    private _route: ActivatedRoute,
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
    this.isOrganizationLoading.set(true);
    this.organizationService.getById(id)
      .pipe(
        take(1),
        tap((res: OrganizationRes) => {
          this.organization.set(res)
          this.createProjectParams.organizationHash = res.id;
        }),
        finalize(() => {
          this.isOrganizationLoading.set(false);
        })
      )
      .subscribe()
  }

  loadOrgProjects() {
    const id = this._route.snapshot.params['orgId'];
    this.isProjectsLoading.set(true);
    this.projectService.getByOrganization(id)
      .pipe(
        take(1),
        tap((res: ProjectRes[]) => {
          this.projects.set(res)
        }),
        finalize(() => {
          this.isProjectsLoading.set(false);
        })
      )
      .subscribe()
  }


  showCreateProjectDialog(): void {
    this.showCreateDialog.set(true);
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

  initials(profile: ProjectResMembers): string {
    const name = profile.name?.trim() || '';
    const surname = profile.surname?.trim() || '';
    const initials = `${name.charAt(0)}${surname.charAt(0)}`.toUpperCase();
    return initials || 'U';
  }

  getAvatarColor(name: string): string {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  trackByMemberId(index: number, member: ProjectResMembers): string {
    return member.userId;
  }

  trackByProjectId(index: number, project: ProjectRes): string {
    return project.id;
  }

  getProjectOptions(project: ProjectRes): MenuItem[] {
    return [
      {
        label: 'Delete project',
        icon: 'pi pi-trash',
        command: () => {
          this.openDeleteDialog(project);
        }
      },
      {
        label: 'Edit project',
        icon: 'pi pi-pencil',
        command: () => {
          this.openEditDialog(project);
        }
      }
    ];
  }

  openDeleteDialog(project: ProjectRes): void {
    this.selectedProjectForDelete = project;
    this.showDeleteDialog.set(true);
  }

  cancelDelete(): void {
    this.showDeleteDialog.set(false);
    this.selectedProjectForDelete = null;
  }

  openEditDialog(project: ProjectRes): void {
    this.selectedProjectForEdit = project;
    this.updateProjectParams.name = project.name;
    this.updateProjectParams.description = project.description;
    this.updateProjectParams.organizationHash = this.organization().id;
    this.showEditDialog.set(true);
  }

  cancelEdit(): void {
    this.showEditDialog.set(false);
    this.selectedProjectForEdit = null;
    this.updateProjectParams = new UpdateProjectReq();
  }

  updateProject(form: NgForm): void {
    if (form.invalid || !this.selectedProjectForEdit) return;

    const projectId = this.selectedProjectForEdit.id;
    this.isUpdating.set(true);
    this.projectService.update(projectId, this.updateProjectParams)
      .pipe(
        take(1),
        tap(() => {
          console.log(this.projects())
          this.projects.update(prev =>
            prev.map(p => p.id === projectId ? {
              ...p,
              name: this.updateProjectParams.name,
              description: this.updateProjectParams.description
            } : p)
          );
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Project updated successfully.',
            life: 3000
          });
          this.cancelEdit();
        }),
        finalize(() => {
          this.isUpdating.set(false);
        })
      )
      .subscribe();
  }

  confirmDeleteProject(): void {
    if (!this.selectedProjectForDelete) return;

    this.isDeleting.set(true);
    this.deleteProject(this.selectedProjectForDelete.id);
  }

  clickOnMenu(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
  }

  toggleMenu(event: Event, menu: any): void {
    event.stopPropagation();
    event.preventDefault();
    menu.toggle(event);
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

          this.showDeleteDialog.set(false);
          this.selectedProjectForDelete = null;
        }),
        finalize(() => {
          this.isDeleting.set(false);
        })
      )
      .subscribe()
  }
}
