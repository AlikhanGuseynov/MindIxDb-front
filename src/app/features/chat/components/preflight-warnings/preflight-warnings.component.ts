import {ChangeDetectionStrategy, Component, Input} from '@angular/core';

@Component({
  selector: 'app-preflight-warnings',
  standalone: true,
  templateUrl: './preflight-warnings.component.html',
  styleUrl: './preflight-warnings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PreflightWarningsComponent {
  @Input({required: true}) warnings: string[] = [];
  @Input() isBlocked = false;
}
