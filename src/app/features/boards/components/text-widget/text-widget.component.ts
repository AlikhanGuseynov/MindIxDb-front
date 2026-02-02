import {AfterViewInit, Component, effect, inject, input, OnDestroy, output, signal} from '@angular/core';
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
  templateUrl: './text-widget.component.html',
  styleUrl: './text-widget.component.scss'
})
export class TextWidgetComponent implements AfterViewInit, OnDestroy {
  widget = input.required<BoardWidgetRes>();
  editMode = input<boolean>(false);

  onContentChange = output<string>();

  private widgetService = inject(BoardWidgetsService);
  private route = inject(ActivatedRoute);

  editor!: Editor;
  htmlContent = new FormControl('');
  saving = signal<boolean>(false);
  private editorBlurHandler = () => this.handleBlur();

  toolbar: Toolbar = [
    ['bold', 'italic'],
    ['underline', 'strike'],
    ['ordered_list', 'bullet_list'],
    [{heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']}],
    ['link'],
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
    this.detachEditorBlur();
    this.editor.destroy();
  }

  ngAfterViewInit(): void {
    this.attachEditorBlur();
  }

  handleBlur(): void {
    console.log('handleBlur')
    if (!this.editMode()) return;
    const html = this.htmlContent.value ?? '';
    const current = this.widget().textHtml ?? '';
    if (html === current) return;
    const nextValue = html.trim();
    this.saveContent(nextValue.length ? html : '');
  }

  private saveContent(html: string): void {
    const orgId = this.route.snapshot.paramMap.get('orgId');
    const boardId = this.route.snapshot.paramMap.get('boardId');
    const widgetId = this.widget().id;

    if (!orgId || !boardId || !widgetId) return;

    this.saving.set(true);
    this.widgetService.updateTextWidget(orgId, boardId, widgetId, {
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

  private attachEditorBlur(): void {
    console.log('attachEditorBlur')
    const view = this.editor?.view;
    if (view?.dom) {
      view.dom.addEventListener('blur', this.editorBlurHandler, true);
    }
  }

  private detachEditorBlur(): void {
    const view = this.editor?.view;
    if (view?.dom) {
      view.dom.removeEventListener('blur', this.editorBlurHandler, true);
    }
  }
}
