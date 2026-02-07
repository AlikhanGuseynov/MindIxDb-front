import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-clarification-prompt',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './clarification-prompt.component.html',
  styleUrl: './clarification-prompt.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ClarificationPromptComponent {
  @Input({required: true}) questions: string[] = [];
  @Output() reply = new EventEmitter<string>();

  replyText = '';

  onReply(): void {
    const text = this.replyText.trim();
    if (text) {
      this.reply.emit(text);
      this.replyText = '';
    }
  }

  onQuestionClick(question: string): void {
    this.reply.emit(question);
  }
}
