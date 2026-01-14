import {ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {DialogModule} from 'primeng/dialog';
import {InputTextModule} from 'primeng/inputtext';
import {DropdownModule} from 'primeng/dropdown';
import {ButtonModule} from 'primeng/button';
import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';
import {SavedScriptAccessLevelEnum} from '@shared/enums/saved-script-access-level.enum';
import {SavedScriptShareRes} from '@api/saved-scripts/models/saved-script-share.res';
import {SavedScriptShareUserReq} from '@api/saved-scripts/models/saved-script-share-user.req';

export interface ShareModalSubmit {
  visibility: SavedScriptVisibilityEnum;
  addUsers: SavedScriptShareUserReq[] | null;
  removeUsers: string[] | null;
}

@Component({
  selector: 'app-script-share-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DialogModule, InputTextModule, DropdownModule, ButtonModule],
  templateUrl: './script-share-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScriptShareModalComponent implements OnChanges {
  readonly SavedScriptVisibilityEnum = SavedScriptVisibilityEnum;

  @Input() visible = false;
  @Input() loading = false;
  @Input() sharedUsers: SavedScriptShareRes[] = [];
  @Input() visibility: SavedScriptVisibilityEnum = SavedScriptVisibilityEnum.Private;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<ShareModalSubmit>();

  visibilityOptions = [
    {label: 'Private', value: SavedScriptVisibilityEnum.Private},
    {label: 'Project', value: SavedScriptVisibilityEnum.Project},
    {label: 'Shared users', value: SavedScriptVisibilityEnum.SharedUsers}
  ];

  accessOptions = [
    {label: 'Read', value: SavedScriptAccessLevelEnum.Read},
    {label: 'Write', value: SavedScriptAccessLevelEnum.Write}
  ];

  removeUsers: string[] = [];
  addedUsers: SavedScriptShareUserReq[] = [];
  localSharedUsers: SavedScriptShareRes[] = [];

  visibilityForm!: FormGroup;
  addUserForm!: FormGroup;

  constructor(private fb: FormBuilder) {
    this.visibilityForm = this.fb.nonNullable.group({
      visibility: [SavedScriptVisibilityEnum.Private, Validators.required]
    });

    this.addUserForm = this.fb.nonNullable.group({
      userId: ['', Validators.required],
      accessLevel: [SavedScriptAccessLevelEnum.Read, Validators.required]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visibility']) {
      this.visibilityForm.patchValue({visibility: this.visibility});
    }
    if (changes['sharedUsers']) {
      this.removeUsers = [];
      this.addedUsers = [];
      this.localSharedUsers = [...this.sharedUsers];
    }
  }

  addUser(): void {
    if (this.addUserForm.invalid) {
      this.addUserForm.markAllAsTouched();
      return;
    }
    const value = this.addUserForm.getRawValue();
    this.addedUsers.push({
      userId: value.userId,
      accessLevel: value.accessLevel
    });
    this.localSharedUsers = [
      ...this.localSharedUsers,
      {userId: value.userId, accessLevel: value.accessLevel}
    ];
    this.addUserForm.reset({
      userId: '',
      accessLevel: SavedScriptAccessLevelEnum.Read
    });
  }

  removeSharedUser(userId: string): void {
    this.removeUsers.push(userId);
    this.localSharedUsers = this.localSharedUsers.filter((user) => user.userId !== userId);
  }

  submit(): void {
    this.submitForm.emit({
      visibility: this.visibilityForm.getRawValue().visibility || SavedScriptVisibilityEnum.Private,
      addUsers: this.addedUsers.length ? this.addedUsers : null,
      removeUsers: this.removeUsers.length ? this.removeUsers : null
    });
  }
}
