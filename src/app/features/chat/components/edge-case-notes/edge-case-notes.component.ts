import {ChangeDetectionStrategy, Component, Input, signal} from '@angular/core';

@Component({
  selector: 'app-edge-case-notes',
  standalone: true,
  templateUrl: './edge-case-notes.component.html',
  styleUrl: './edge-case-notes.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EdgeCaseNotesComponent {
  @Input({required: true}) notes: string[] = [];
  collapsed = signal(false);

  toggle(): void {
    this.collapsed.update(v => !v);
  }
}
