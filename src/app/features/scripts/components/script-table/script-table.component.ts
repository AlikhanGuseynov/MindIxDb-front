import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {TableModule} from 'primeng/table';
import {ButtonModule} from 'primeng/button';
import {TagModule} from 'primeng/tag';
import {Tooltip} from 'primeng/tooltip';
import {ScriptSummaryRes} from '@api/saved-scripts/models/script-summary.res';
import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

@Component({
  selector: 'app-script-table',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TagModule, Tooltip],
  templateUrl: './script-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptTableComponent {
  @Input() title = '';
  @Input() scripts: ScriptSummaryRes[] | null = [];
  @Input() emptyMessage = 'No scripts found.';
  @Input() actionsDisabled = false;

  @Output() view = new EventEmitter<ScriptSummaryRes>();
  @Output() run = new EventEmitter<ScriptSummaryRes>();
  @Output() edit = new EventEmitter<ScriptSummaryRes>();
  @Output() share = new EventEmitter<ScriptSummaryRes>();
  @Output() copy = new EventEmitter<ScriptSummaryRes>();

  getVisibilityLabel(value: SavedScriptVisibilityEnum): string {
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

  getVisibilitySeverity(value: SavedScriptVisibilityEnum): string {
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
