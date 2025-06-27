import {ChangeDetectionStrategy, Component} from '@angular/core';
import {Card} from 'primeng/card';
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
import {map, Observable, take, tap} from 'rxjs';
import {Router, RouterLink} from '@angular/router';
import {OrganizationReq} from '@api/organization/models/organization.req';
import {Dialog} from 'primeng/dialog';
import {FormsModule, NgForm} from '@angular/forms';
import {Textarea} from 'primeng/textarea';
import {Tooltip} from 'primeng/tooltip';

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

  items: MenuItem[] = [
    {
      label: 'Options',
      items: [
        {
          label: 'Refresh',
          icon: 'pi pi-refresh'
        },
        {
          label: 'Export',
          icon: 'pi pi-upload'
        }
      ]
    }
  ];
  createOrgParams = new OrganizationReq();
  orgList$!: Observable<OrganizationRes[]>;
  visible: boolean = false;

  constructor(
    private organizationService: OrganizationService,
    private router: Router,
  ) {
    this.orgList()
  }

  orgList() {
    this.orgList$ = this.organizationService.getAll()
      .pipe(
        map(orgList => {
          orgList.map(a => {
            a.members.push(...a.members)
            a.members.push(...a.members)
            a.members.push(...a.members)
            a.members.push(...a.members)
            return a
          })
          console.log(0)
          return orgList;
        })
      );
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


}
