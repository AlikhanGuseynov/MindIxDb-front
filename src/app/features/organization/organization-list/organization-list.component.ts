import {ChangeDetectionStrategy, Component} from '@angular/core';
import {Card} from 'primeng/card';
import {AsyncPipe, NgForOf, NgIf, SlicePipe} from '@angular/common';
import {Avatar} from 'primeng/avatar';
import {AvatarGroup} from 'primeng/avatargroup';
import {Menu} from 'primeng/menu';
import {Button} from 'primeng/button';
import {MenuItem, MenuItemCommandEvent} from 'primeng/api';
import {IconField} from 'primeng/iconfield';
import {InputIcon} from 'primeng/inputicon';
import {InputText} from 'primeng/inputtext';
import {OrganizationService} from '@api/organization/organization.service';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {map, Observable, shareReplay, take, tap} from 'rxjs';
import {Router, RouterLink} from '@angular/router';
import {OrganizationReq} from '@api/organization/models/organization.req';
import {Dialog} from 'primeng/dialog';
import {FormsModule, NgForm} from '@angular/forms';
import {Textarea} from 'primeng/textarea';
import {Tooltip} from 'primeng/tooltip';
import {ConfirmationModalService} from '@shared/service/confirmation-modal.service';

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
    SlicePipe
  ],
  templateUrl: './organization-list.component.html',
  styleUrl: './organization-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrganizationListComponent {

  getOptions(org: OrganizationRes): MenuItem[]{
    return [
      {
        label: 'Options',
        items: [
          {
            label: 'Delete',
            icon: 'pi pi-trash',
            command: () => {
              this.openModalForRemoveOrganization(org);
            }
          },
        ]
      }
    ]

  }

  createOrgParams = new OrganizationReq();
  orgList$!: Observable<OrganizationRes[]>;
  visible: boolean = false;

  constructor(
    private organizationService: OrganizationService,
    private router: Router,
    private confirmationModalService: ConfirmationModalService,
  ) {
    this.orgList()
  }

  openModalForRemoveOrganization(org: OrganizationRes){
    this.confirmationModalService.open()
  }



  orgList() {
    this.orgList$ = this.organizationService.getAll();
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
