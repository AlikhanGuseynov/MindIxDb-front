import {ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ChipsModule} from 'primeng/chips';
import {Textarea} from 'primeng/textarea';
import {ButtonModule} from 'primeng/button';
import {CreateSavedScriptReq} from '@api/saved-scripts/models/create-saved-script.req';
import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

interface ProjectOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-script-create-modal',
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
  templateUrl: './script-create-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptCreateModalComponent implements OnChanges {
  @Input() visible = false;
  @Input() loading = false;
  @Input() projectId: string | null = null;
  @Input() projectOptions: ProjectOption[] = [];
  @Input() allowProjectSelect = true;
  @Input() showSqlText = true;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<CreateSavedScriptReq & {projectId: string}>();

  visibilityOptions = [
    {label: 'Private', value: SavedScriptVisibilityEnum.Private},
    {label: 'Project', value: SavedScriptVisibilityEnum.Project},
    {label: 'Shared users', value: SavedScriptVisibilityEnum.SharedUsers}
  ];
  form!: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      projectId: ['', Validators.required],
      name: ['', Validators.required],
      description: [''],
      visibility: [SavedScriptVisibilityEnum.Private],
      sqlText: [''],
      tags: [[] as string[]]
    });
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectId']) {
      this.form.patchValue({projectId: this.projectId || ''});
    }
    if (changes['visible'] && this.visible) {
      this.form.reset({
        projectId: this.projectId || '',
        name: '',
        description: '',
        visibility: SavedScriptVisibilityEnum.Private,
        sqlText: '',
        tags: []
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitForm.emit(this.form.getRawValue() as CreateSavedScriptReq & {projectId: string});
  }
}
