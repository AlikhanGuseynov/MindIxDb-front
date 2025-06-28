import {ChangeDetectionStrategy, Component, Input, signal} from '@angular/core';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {Button} from 'primeng/button';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-organization-by-id-header',
  imports: [
    Button,
    DatePipe
  ],
  templateUrl: './organization-by-id-header.component.html',
  styleUrl: './organization-by-id-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrganizationByIdHeaderComponent {
  @Input() organization = new OrganizationRes();
}
