import { ChangeDetectionStrategy, Component } from '@angular/core';
import {FormsModule} from "@angular/forms";
import {RouterLink} from '@angular/router';
import {RegisterReq} from '@api/auth/models/register.req';

@Component({
  selector: 'app-register',
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true
})
export class RegisterComponent {
  data = new RegisterReq();

}
