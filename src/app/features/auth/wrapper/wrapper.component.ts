import { ChangeDetectionStrategy, Component } from '@angular/core';
import {RouterOutlet} from '@angular/router';

@Component({
  selector: 'app-wrapper',
  imports: [
    RouterOutlet
  ],
  templateUrl: './wrapper.component.html',
  styleUrl: './wrapper.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class WrapperComponent {

}
