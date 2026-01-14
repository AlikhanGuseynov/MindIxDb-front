import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {DialogModule} from 'primeng/dialog';
import {TableModule} from 'primeng/table';
import {ButtonModule} from 'primeng/button';
import {RunSavedScriptRes} from '@api/saved-scripts/models/run-saved-script.res';
import {SavedScriptTableColumnRes} from '@api/saved-scripts/models/saved-script-table-column.res';

@Component({
  selector: 'app-script-run-result',
  standalone: true,
  imports: [CommonModule, DialogModule, TableModule, ButtonModule],
  templateUrl: './script-run-result.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptRunResultComponent {
  @Input() visible = false;
  @Input() result: RunSavedScriptRes | null = null;

  @Output() close = new EventEmitter<void>();

  get columns(): SavedScriptTableColumnRes[] {
    return this.result?.columns || [];
  }

  get rows(): unknown[][] {
    return this.result?.tableRef?.preview || [];
  }

  formatCell(value: unknown): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  }
}
