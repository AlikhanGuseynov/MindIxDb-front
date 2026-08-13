import {ChangeDetectionStrategy, Component, Input, signal} from '@angular/core';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {Button} from 'primeng/button';
import {DatePipe} from '@angular/common';
import {Skeleton} from 'primeng/skeleton';

@Component({
  selector: 'app-organization-by-id-header',
  imports: [
    Button,
    DatePipe,
    Skeleton
  ],
  templateUrl: './organization-by-id-header.component.html',
  styleUrl: './organization-by-id-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrganizationByIdHeaderComponent {
  @Input() organization = new OrganizationRes();
  @Input() loading = false;
}
