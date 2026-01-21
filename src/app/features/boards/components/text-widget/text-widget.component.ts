import {Component, input, output, effect, signal, OnDestroy, inject} from '@angular/core';
import {BoardWidgetRes} from '@api/board-widgets/models/board-widget.res';
import {CommonModule} from '@angular/common';
import {Editor, NgxEditorModule, Toolbar} from 'ngx-editor';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {debounceTime, distinctUntilChanged} from 'rxjs';
import {BoardWidgetsService} from '@api/board-widgets/board-widgets.service';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'app-text-widget',
  standalone: true,
  imports: [CommonModule, NgxEditorModule, ReactiveFormsModule],
  template: `
    @if (editMode()) {
      <div class="ngx-editor-wrapper">
        <ngx-editor-menu [editor]="editor" [toolbar]="toolbar"></ngx-editor-menu>
        <ngx-editor
          [editor]="editor"
          [formControl]="htmlContent"
          [placeholder]="'Start typing...'"
        ></ngx-editor>
      </div>
    } @else {
      @if (widget().textHtml) {
        <div class="prose prose-sm max-w-none" [innerHTML]="widget().textHtml"></div>
      } @else {
        <p class="text-gray-700">No content</p>
      }
    }
  `,
  styles: [`
    .ngx-editor-wrapper {
      border: 1px solid #e5e7eb;
      border-radius: 0.5rem;
      overflow: hidden;
    }

    ::ng-deep {
      .NgxEditor__MenuBar {
        border-bottom: 1px solid #e5e7eb;
        background: #f9fafb;
        padding: 0.5rem;
      }

      .NgxEditor {
        min-height: 150px;
      }

      .NgxEditor__Content {
        padding: 1rem;
      }
    }
  `]
})
export class TextWidgetComponent implements OnDestroy {
  widget = input.required<BoardWidgetRes>();
  editMode = input<boolean>(false);

  onContentChange = output<string>();

  private widgetService = inject(BoardWidgetsService);
  private route = inject(ActivatedRoute);

  editor!: Editor;
  htmlContent = new FormControl('');
  saving = signal<boolean>(false);

  toolbar: Toolbar = [
    ['bold', 'italic'],
    ['underline', 'strike'],
    ['code', 'blockquote'],
    ['ordered_list', 'bullet_list'],
    [{heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']}],
    ['link', 'image'],
    ['text_color', 'background_color'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
  ];

  constructor() {
    this.editor = new Editor();

    effect(() => {
      const widget = this.widget();
      if (widget.textHtml && this.htmlContent.value !== widget.textHtml) {
        this.htmlContent.setValue(widget.textHtml, {emitEvent: false});
      }
    });

    this.htmlContent.valueChanges
      .pipe(
        debounceTime(800),
        distinctUntilChanged()
      )
      .subscribe(html => {
        if (html && this.editMode()) {
          this.saveContent(html);
        }
      });
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }

  private saveContent(html: string): void {
    const projectId = this.route.snapshot.paramMap.get('projectId');
    const boardId = this.route.snapshot.paramMap.get('boardId');
    const widgetId = this.widget().id;

    if (!projectId || !boardId || !widgetId) return;

    this.saving.set(true);
    this.widgetService.updateTextWidget(projectId, boardId, widgetId, {
      title: this.widget().title,
      textHtml: html
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.onContentChange.emit(html);
      },
      error: () => {
        this.saving.set(false);
      }
    });
  }
}
