import { ChangeDetectionStrategy, Component } from '@angular/core';
import {Card} from 'primeng/card';

@Component({
  selector: 'app-organization-list',
  imports: [
    Card
  ],
  templateUrl: './organization-list.component.html',
  styleUrl: './organization-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrganizationListComponent {

}
