import {ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ChipsModule} from 'primeng/chips';
import {Textarea} from 'primeng/textarea';
import {ButtonModule} from 'primeng/button';
import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';
import {UpdateSavedScriptReq} from '@api/saved-scripts/models/update-saved-script.req';
import {CreateSavedScriptRes} from '@api/saved-scripts/models/create-saved-script.res';

@Component({
  selector: 'app-script-edit-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    ChipsModule,
    Textarea,
    ButtonModule
  ],
  templateUrl: './script-edit-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptEditModalComponent implements OnChanges {
  @Input() visible = false;
  @Input() loading = false;
  @Input() script: CreateSavedScriptRes | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<UpdateSavedScriptReq>();

  visibilityOptions = [
    {label: 'Private', value: SavedScriptVisibilityEnum.Private},
    {label: 'Project', value: SavedScriptVisibilityEnum.Project},
    {label: 'Shared users', value: SavedScriptVisibilityEnum.SharedUsers}
  ];

  form!: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      visibility: [SavedScriptVisibilityEnum.Private],
      tags: [[] as string[]]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['script'] && this.script) {
      this.form.patchValue({
        name: this.script.name || '',
        description: this.script.description || '',
        visibility: this.script.visibility,
        tags: this.script.tags || []
      });
    }
    if (changes['visible'] && this.visible && this.script) {
      this.form.patchValue({
        name: this.script.name || '',
        description: this.script.description || '',
        visibility: this.script.visibility,
        tags: this.script.tags || []
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitForm.emit(this.form.getRawValue());
  }
}
