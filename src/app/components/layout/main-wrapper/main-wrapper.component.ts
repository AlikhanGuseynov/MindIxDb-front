import { ChangeDetectionStrategy, Component } from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {HeaderComponent} from '../header/header.component';
import {SidebarComponent} from '../sidebar/sidebar.component';

@Component({
  selector: 'app-main-wrapper',
  imports: [
    RouterOutlet,
    HeaderComponent,
    SidebarComponent
  ],
  templateUrl: './main-wrapper.component.html',
  styleUrl: './main-wrapper.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MainWrapperComponent {

}
