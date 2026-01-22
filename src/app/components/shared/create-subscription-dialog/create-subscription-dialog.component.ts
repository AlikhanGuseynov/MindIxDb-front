import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  signal
} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {DialogModule} from 'primeng/dialog';
import {ButtonModule} from 'primeng/button';
import {DropdownModule} from 'primeng/dropdown';
import {InputTextModule} from 'primeng/inputtext';
import {InputSwitchModule} from 'primeng/inputswitch';
import {catchError, finalize, forkJoin, of, tap} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {SubscriptionsApi} from '@api/subscriptions/subscriptions.api';
import {DataBaseService} from '@api/data-base/data-base.service';
import {DatabaseRes} from '@api/data-base/models/database.res';
import {
  CreateSubscriptionFromMessageReqDto,
  SubscriptionScheduleType,
  SubscriptionSafeResDto,
  TelegramConnectionResDto
} from '@api/subscriptions/subscriptions.models';
import {
  DAY_OF_WEEK_OPTIONS,
  SCHEDULE_TYPE_OPTIONS,
  hhmmToMinutes
} from '../../../features/subscriptions/subscriptions.utils';
import {MessageService} from 'primeng/api';

interface SelectOption<T> {
  label: string;
  value: T;
  disabled?: boolean;
}

@Component({
  selector: 'app-create-subscription-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    DropdownModule,
    InputTextModule,
    InputSwitchModule
  ],
  templateUrl: './create-subscription-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreateSubscriptionDialogComponent implements OnInit {
  @Input() visible = false;
  @Input() projectId = '';
  @Input() messageId = '';
  @Input() defaultName = '';

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() subscriptionCreated = new EventEmitter<SubscriptionSafeResDto>();

  private formBuilder = inject(FormBuilder);
  private subscriptionsApi = inject(SubscriptionsApi);
  private dataBaseService = inject(DataBaseService);
  private messageService = inject(MessageService);
  private destroyRef = inject(DestroyRef);

  loading = signal(false);
  saving = signal(false);
  databases = signal<DatabaseRes[]>([]);
  telegramConnections = signal<TelegramConnectionResDto[]>([]);

  scheduleOptions = SCHEDULE_TYPE_OPTIONS;
  dayOfWeekOptions = DAY_OF_WEEK_OPTIONS;

  databaseOptions = signal<SelectOption<string>[]>([]);
  telegramOptions = signal<SelectOption<string>[]>([]);

  form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    databaseId: ['', Validators.required],
    telegramConnectionId: ['', Validators.required],
    scheduleType: [SubscriptionScheduleType.IntervalMinutes, Validators.required],
    intervalMinutes: [null as number | null],
    timeOfDay: [''],
    dayOfWeek: [null as number | null],
    timezone: ['Asia/Baku'],
    isEnabled: [true],
    dedupEnabled: [true]
  });

  ngOnInit(): void {
    this.form.get('scheduleType')?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(scheduleType => this.updateScheduleValidators(Number(scheduleType)));

    if (this.defaultName) {
      this.form.patchValue({name: this.defaultName});
    }

    this.loadData();
  }

  private loadData(): void {
    if (!this.projectId) {
      return;
    }

    this.loading.set(true);

    const databaseRequest$ = this.dataBaseService.list(this.projectId)
      .pipe(catchError(() => of([] as DatabaseRes[])));
    const telegramRequest$ = this.subscriptionsApi.listTelegramConnections(this.projectId);

    forkJoin({
      databases: databaseRequest$,
      telegrams: telegramRequest$
    }).pipe(
      tap(({databases, telegrams}) => {
        this.databases.set(databases);
        this.telegramConnections.set(telegrams);

        this.databaseOptions.set(
          databases
            .filter(db => db.id)
            .map(db => ({
              label: db.name || db.id || 'Database',
              value: db.id as string
            }))
        );

        this.telegramOptions.set(
          telegrams.map(conn => ({
            label: conn.isConnected ? conn.chatId : `${conn.chatId} (disconnected)`,
            value: conn.id,
            disabled: !conn.isConnected
          }))
        );
      }),
      catchError(() => of(null)),
      finalize(() => this.loading.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.projectId || !this.messageId) {
      return;
    }

    this.saving.set(true);

    const value = this.form.getRawValue();
    const scheduleType = Number(value.scheduleType);

    const payload: CreateSubscriptionFromMessageReqDto = {
      messageId: this.messageId,
      name: value.name || null,
      telegramConnectionId: value.telegramConnectionId || '',
      databaseId: value.databaseId || null,
      scheduleType,
      intervalMinutes: scheduleType === SubscriptionScheduleType.IntervalMinutes ? value.intervalMinutes : null,
      timeOfDayMinutes: scheduleType === SubscriptionScheduleType.DailyAt || scheduleType === SubscriptionScheduleType.WeeklyAt
        ? hhmmToMinutes(value.timeOfDay)
        : null,
      dayOfWeek: scheduleType === SubscriptionScheduleType.WeeklyAt ? value.dayOfWeek : null,
      timezone: value.timezone || 'Asia/Baku',
      isEnabled: value.isEnabled ?? true,
      dedupEnabled: value.dedupEnabled ?? true
    };

    this.subscriptionsApi.createFromMessage(this.projectId, payload)
      .pipe(
        tap(response => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Subscription created successfully'
          });
          this.subscriptionCreated.emit(response);
          this.close();
        }),
        catchError(error => {
          const message = error?.error?.message || 'Failed to create subscription';
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: message
          });
          return of(null);
        }),
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  close(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.form.reset({
      name: '',
      databaseId: '',
      telegramConnectionId: '',
      scheduleType: SubscriptionScheduleType.IntervalMinutes,
      intervalMinutes: null,
      timeOfDay: '',
      dayOfWeek: null,
      timezone: 'Asia/Baku',
      isEnabled: true,
      dedupEnabled: true
    });
  }

  private updateScheduleValidators(scheduleType: number): void {
    const intervalControl = this.form.get('intervalMinutes');
    const timeControl = this.form.get('timeOfDay');
    const dayControl = this.form.get('dayOfWeek');

    intervalControl?.clearValidators();
    timeControl?.clearValidators();
    dayControl?.clearValidators();

    if (scheduleType === SubscriptionScheduleType.IntervalMinutes) {
      intervalControl?.setValidators([Validators.required, Validators.min(5), Validators.max(1440)]);
    }

    if (scheduleType === SubscriptionScheduleType.DailyAt) {
      timeControl?.setValidators([Validators.required]);
    }

    if (scheduleType === SubscriptionScheduleType.WeeklyAt) {
      timeControl?.setValidators([Validators.required]);
      dayControl?.setValidators([Validators.required]);
    }

    intervalControl?.updateValueAndValidity();
    timeControl?.updateValueAndValidity();
    dayControl?.updateValueAndValidity();
  }

  getControlError(controlName: string): string | null {
    const control = this.form.get(controlName);
    if (!control || !control.touched || !control.errors) {
      return null;
    }
    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['maxlength']) {
      return 'Maximum length exceeded.';
    }
    if (control.errors['min'] || control.errors['max']) {
      return 'Value is out of allowed range.';
    }
    return null;
  }
}
