import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {DividerModule} from 'primeng/divider';
import {ProjectScriptsGroupRes} from '@api/saved-scripts/models/project-scripts-group.res';
import {ScriptSummaryRes} from '@api/saved-scripts/models/script-summary.res';
import {ScriptTableComponent} from '../script-table/script-table.component';

export interface ScriptActionEvent {
  projectId: string;
  script: ScriptSummaryRes;
}

@Component({
  selector: 'app-scripts-project-group',
  standalone: true,
  imports: [CommonModule, DividerModule, ScriptTableComponent],
  templateUrl: './scripts-project-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptsProjectGroupComponent {
  @Input() projectGroup: ProjectScriptsGroupRes | null = null;
  @Input() showHeader = true;
  @Input() actionsDisabled = false;

  @Output() view = new EventEmitter<ScriptActionEvent>();
  @Output() run = new EventEmitter<ScriptActionEvent>();
  @Output() edit = new EventEmitter<ScriptActionEvent>();
  @Output() share = new EventEmitter<ScriptActionEvent>();
  @Output() copy = new EventEmitter<ScriptActionEvent>();

  emitAction(event: ScriptSummaryRes, emitter: EventEmitter<ScriptActionEvent>): void {
    const projectId = this.projectGroup?.project?.id || '';
    if (!projectId) {
      return;
    }
    emitter.emit({projectId, script: event});
  }
}
