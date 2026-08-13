import {ChangeDetectionStrategy, Component, OnInit, signal} from '@angular/core';
import {Card} from 'primeng/card';
import {Skeleton} from 'primeng/skeleton';
import {AsyncPipe, NgForOf, NgIf, SlicePipe} from '@angular/common';
import {Avatar} from 'primeng/avatar';
import {AvatarGroup} from 'primeng/avatargroup';
import {Menu} from 'primeng/menu';
import {Button} from 'primeng/button';
import {MenuItem} from 'primeng/api';
import {IconField} from 'primeng/iconfield';
import {InputIcon} from 'primeng/inputicon';
import {InputText} from 'primeng/inputtext';
import {OrganizationService} from '@api/organization/organization.service';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {BehaviorSubject, finalize, take, tap} from 'rxjs';
import {Router, RouterLink} from '@angular/router';
import {OrganizationReq} from '@api/organization/models/organization.req';
import {Dialog} from 'primeng/dialog';
import {FormsModule, NgForm} from '@angular/forms';
import {Textarea} from 'primeng/textarea';
import {Tooltip} from 'primeng/tooltip';
import {NotificationService} from '@shared/service/notification.service';

@Component({
  selector: 'app-organization-list',
  imports: [
    Card,
    NgForOf,
    Avatar,
    AvatarGroup,
    Menu,
    Button,
    IconField,
    InputIcon,
    InputText,
    AsyncPipe,
    RouterLink,
    Dialog,
    FormsModule,
    Textarea,
    NgIf,
    Tooltip,
    SlicePipe,
    Skeleton
  ],
  templateUrl: './organization-list.component.html',
  styleUrl: './organization-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrganizationListComponent implements OnInit {

  getOptions(org: OrganizationRes): MenuItem[] {
    return [
      {
        label: 'Удалить проект',
        icon: 'pi pi-trash',
        command: () => {
          this.openDeleteModal(org);
        }
      },
      {
        label: 'Сменить название',
        icon: 'pi pi-pencil',
        command: () => {
          this.openRenameModal(org);
        }
      }
    ];
  }
  private orgListSubject = new BehaviorSubject<OrganizationRes[]>([]);
  createOrgParams = new OrganizationReq();
  orgList$ = this.orgListSubject.asObservable();
  visible = false;
  deleteVisible = false;
  renameVisible = false;
  deleteConfirmName = '';
  renameName = '';
  deleteLoading = false;
  renameLoading = false;
  selectedOrg: OrganizationRes | null = null;
  isLoading = signal<boolean>(true);
  readonly skeletonItems = [1, 2, 3, 4, 5, 6];


  constructor(
    private organizationService: OrganizationService,
    private router: Router,
    private notificationService: NotificationService
  ) {
  }

  ngOnInit(): void {
    this.loadOrganizations();
  }

  openDeleteModal(org: OrganizationRes) {
    this.selectedOrg = org;
    this.deleteConfirmName = '';
    this.deleteVisible = true;
  }

  openRenameModal(org: OrganizationRes) {
    this.selectedOrg = org;
    this.renameName = org.name;
    this.renameVisible = true;
  }

  closeDeleteModal() {
    this.deleteVisible = false;
    this.deleteConfirmName = '';
    this.selectedOrg = null;
  }

  closeRenameModal() {
    this.renameVisible = false;
    this.renameName = '';
    this.selectedOrg = null;
  }

  get deleteConfirmDisabled(): boolean {
    return (
      this.deleteLoading ||
      !this.selectedOrg ||
      this.deleteConfirmName.trim() !== this.selectedOrg.name.trim()
    );
  }

  get renameSaveDisabled(): boolean {
    const trimmedName = this.renameName.trim();
    return (
      this.renameLoading ||
      !this.selectedOrg ||
      trimmedName.length === 0 ||
      trimmedName === this.selectedOrg.name.trim()
    );
  }

  confirmDelete() {
    if (this.deleteConfirmDisabled || !this.selectedOrg) {
      return;
    }

    const orgId = this.selectedOrg.id;
    this.deleteLoading = true;
    this.organizationService.delete(orgId)
      .pipe(
        take(1),
        finalize(() => {
          this.deleteLoading = false;
        })
      )
      .subscribe({
        next: () => {
          const updatedList = this.orgListSubject.value.filter(org => org.id !== orgId);
          this.orgListSubject.next(updatedList);
          this.closeDeleteModal();
        },
        error: () => {
          this.notificationService.showError('Не удалось удалить организацию');
        }
      });
  }

  saveRename() {
    if (this.renameSaveDisabled || !this.selectedOrg) {
      return;
    }

    const trimmedName = this.renameName.trim();
    const updatePayload: OrganizationReq = {
      name: trimmedName,
      description: this.selectedOrg.description
    };
    const orgId = this.selectedOrg.id;
    this.renameLoading = true;
    this.organizationService.update(orgId, updatePayload)
      .pipe(
        take(1),
        finalize(() => {
          this.renameLoading = false;
        })
      )
      .subscribe({
        next: (updated) => {
          const nextList = this.orgListSubject.value.map(org => {
            if (org.id !== orgId) {
              return org;
            }

            return {
              ...org,
              ...updated,
              name: updated?.name ?? trimmedName
            };
          });
          this.orgListSubject.next(nextList);
          this.closeRenameModal();
        },
        error: () => {
          this.notificationService.showError('Не удалось переименовать организацию');
        }
      });
  }

  private loadOrganizations() {
    this.isLoading.set(true);
    this.organizationService.list()
      .pipe(
        take(1),
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({
        next: (organizations) => {
          this.orgListSubject.next(organizations);
        },
        error: () => {
          this.notificationService.showError('Не удалось загрузить организации');
        }
      });
  }

  createOrganization(form: NgForm) {
    if (form.invalid) return
    this.organizationService.create(this.createOrgParams)
      .pipe(
        take(1),
        tap((res: OrganizationRes) => {
          this.router.navigate(['/organization', res.id]);
        })
      )
      .subscribe()
  }

  shopCreateModal() {
    this.visible = true;
  }

  clickOnMenu($event: Event) {
    $event.stopPropagation();
    $event.preventDefault();
  }


}
