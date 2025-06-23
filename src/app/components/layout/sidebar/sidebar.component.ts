import { ChangeDetectionStrategy, Component } from '@angular/core';
import {Divider} from 'primeng/divider';
import {Avatar} from 'primeng/avatar';

@Component({
  selector: 'app-sidebar',
  imports: [
    Divider,
    Avatar
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class SidebarComponent {

}
