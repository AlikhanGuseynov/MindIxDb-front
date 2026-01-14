import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

interface SettingsTab {
  label: string;
  icon: string;
}

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule, ButtonModule, InputTextModule],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPageComponent {
  tabs: SettingsTab[] = [
    { label: 'Profile', icon: 'pi-user' },
    { label: 'Account', icon: 'pi-cog' },
    { label: 'Appearance', icon: 'pi-palette' },
    { label: 'Accessibility', icon: 'pi-eye' },
    { label: 'Notifications', icon: 'pi-bell' }
  ];
  activeTab = 'Profile';
}
