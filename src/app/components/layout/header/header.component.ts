import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {ButtonModule} from 'primeng/button';
import {AvatarModule} from 'primeng/avatar';
import {HeaderService} from '@shared/service/header.service';

@Component({
  selector: 'app-header',
  imports: [
    ButtonModule,
    AvatarModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderComponent {
  private headerService = inject(HeaderService);

  // Signals из сервиса
  title = this.headerService.title;
  subtitle = this.headerService.subtitle;
  actions = this.headerService.actions;

  onActionClick(actionId: string): void {
    this.headerService.triggerAction(actionId);
  }
}
