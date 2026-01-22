import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ProfilePageComponent } from '../profile/profile-page/profile-page.component';
import { IntegrationsTabComponent } from './integrations/integrations-tab.component';

interface SettingsTab {
  key: string;
  label: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [CommonModule, ButtonModule, ProfilePageComponent, IntegrationsTabComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPageComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  tabs: SettingsTab[] = [
    { key: 'profile', label: 'Profile', icon: 'pi-user', description: 'Personal details, avatar, and preferences.' },
    { key: 'integrations', label: 'Integrations', icon: 'pi-link', description: 'Connect Telegram and manage message delivery.' },
    { key: 'account', label: 'Account', icon: 'pi-cog', description: 'Security, email, and account access.' },
    { key: 'appearance', label: 'Appearance', icon: 'pi-palette', description: 'Theme preferences and interface density.' },
    { key: 'accessibility', label: 'Accessibility', icon: 'pi-eye', description: 'Contrast, font scaling, and focus options.' },
    { key: 'notifications', label: 'Notifications', icon: 'pi-bell', description: 'Email alerts and product updates.' }
  ];
  activeTab = this.tabs[0];

  ngOnInit(): void {
    const fragment = this.route.snapshot.fragment;
    if (fragment) {
      const tab = this.tabs.find((t) => t.key === fragment);
      if (tab) {
        this.activeTab = tab;
      }
    }
  }

  setActiveTab(tab: SettingsTab): void {
    this.activeTab = tab;
    this.router.navigate([], {
      fragment: tab.key,
      replaceUrl: true
    });
  }
}
