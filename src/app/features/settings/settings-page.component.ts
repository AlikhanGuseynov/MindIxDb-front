import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ProfilePageComponent } from '../profile/profile-page/profile-page.component';

interface SettingsTab {
  label: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule, ButtonModule, ProfilePageComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPageComponent {
  tabs: SettingsTab[] = [
    { label: 'Profile', icon: 'pi-user', description: 'Personal details, avatar, and preferences.' },
    { label: 'Account', icon: 'pi-cog', description: 'Security, email, and account access.' },
    { label: 'Appearance', icon: 'pi-palette', description: 'Theme preferences and interface density.' },
    { label: 'Accessibility', icon: 'pi-eye', description: 'Contrast, font scaling, and focus options.' },
    { label: 'Notifications', icon: 'pi-bell', description: 'Email alerts and product updates.' }
  ];
  activeTab = this.tabs[0];

  setActiveTab(tab: SettingsTab): void {
    this.activeTab = tab;
  }
}
