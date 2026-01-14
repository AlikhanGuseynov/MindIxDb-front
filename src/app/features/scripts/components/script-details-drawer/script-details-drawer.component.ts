import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {DialogModule} from 'primeng/dialog';
import {ButtonModule} from 'primeng/button';
import {TagModule} from 'primeng/tag';
import {ChipModule} from 'primeng/chip';
import {Textarea} from 'primeng/textarea';
import {SkeletonModule} from 'primeng/skeleton';
import {CreateSavedScriptRes} from '@api/saved-scripts/models/create-saved-script.res';
import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

@Component({
  selector: 'app-script-details-drawer',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule, TagModule, ChipModule, Textarea, SkeletonModule],
  templateUrl: './script-details-drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptDetailsDrawerComponent {
  @Input() visible = false;
  @Input() loading = false;
  @Input() runLoading = false;
  @Input() script: CreateSavedScriptRes | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() run = new EventEmitter<void>();
  @Output() edit = new EventEmitter<void>();
  @Output() share = new EventEmitter<void>();
  @Output() copy = new EventEmitter<void>();

  getVisibilityLabel(value: SavedScriptVisibilityEnum | null): string {
    switch (value) {
      case SavedScriptVisibilityEnum.Private:
        return 'Private';
      case SavedScriptVisibilityEnum.Project:
        return 'Project';
      case SavedScriptVisibilityEnum.SharedUsers:
        return 'Shared users';
      default:
        return 'Unknown';
    }
  }

  getVisibilitySeverity(value: SavedScriptVisibilityEnum | null): string {
    switch (value) {
      case SavedScriptVisibilityEnum.Private:
        return 'danger';
      case SavedScriptVisibilityEnum.Project:
        return 'info';
      case SavedScriptVisibilityEnum.SharedUsers:
        return 'success';
      default:
        return 'secondary';
    }
  }
}
