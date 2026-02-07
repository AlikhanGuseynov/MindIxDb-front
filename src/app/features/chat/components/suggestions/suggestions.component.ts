import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';

@Component({
  selector: 'app-suggestions',
  standalone: true,
  templateUrl: './suggestions.component.html',
  styleUrl: './suggestions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuggestionsComponent {
  @Input({required: true}) suggestions: string[] = [];
  @Output() suggestionClicked = new EventEmitter<string>();

  onClick(suggestion: string): void {
    this.suggestionClicked.emit(suggestion);
  }
}
