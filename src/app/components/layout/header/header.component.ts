import {ChangeDetectionStrategy, Component} from '@angular/core';
import {Button} from 'primeng/button';
import {Ripple} from 'primeng/ripple';

@Component({
  selector: 'app-header',
  imports: [
    Button,
    Ripple
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent {

}
