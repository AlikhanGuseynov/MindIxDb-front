import {ChangeDetectionStrategy, Component} from '@angular/core';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {InputTextareaModule} from 'primeng/inputtextarea';

@Component({
  selector: 'app-contact-us',
  imports: [ButtonModule, InputTextModule, InputTextareaModule],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class ContactUsComponent {

}
