import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal
} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {DropdownModule} from 'primeng/dropdown';
import {InputTextModule} from 'primeng/inputtext';
import {Textarea} from 'primeng/textarea';
import {ButtonModule} from 'primeng/button';
import {InputSwitchModule} from 'primeng/inputswitch';
import {MessageService} from 'primeng/api';
import {catchError, finalize, forkJoin, of, switchMap, tap} from 'rxjs';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {SubscriptionsApi} from '@api/subscriptions/subscriptions.api';
import {
  CreateSubscriptionReqDto,
  CustomError,
  SubscriptionResDto,
  SubscriptionScheduleType,
  TelegramConnectionResDto,
  UpdateSubscriptionReqDto
} from '@api/subscriptions/subscriptions.models';
import {DataBaseService} from '@api/data-base/data-base.service';
import {DatabaseRes} from '@api/data-base/models/database.res';
import {
  DAY_OF_WEEK_OPTIONS,
  SCHEDULE_TYPE_OPTIONS,
  getPrimaryErrorMessage,
  hhmmToMinutes,
  minutesToHhmm,
  parseBackendErrors
} from '../../subscriptions.utils';
import {DataBaseListItemRes} from '@api/data-base/models/data-base-list-item.res';

interface SelectOption<T> {
  label: string;
  value: T;
  disabled?: boolean;
}

@Component({
  selector: 'app-subscription-form-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DropdownModule,
    InputTextModule,
    Textarea,
    ButtonModule,
    InputSwitchModule
  ],
  templateUrl: './subscription-form-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SubscriptionFormPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private formBuilder = inject(FormBuilder);
  private subscriptionsApi = inject(SubscriptionsApi);
  private dataBaseService = inject(DataBaseService);
  private messageService = inject(MessageService);
  private destroyRef = inject(DestroyRef);

  loading = signal(false);
  saving = signal(false);
  testing = signal(false);
  accessDenied = signal(false);

  projectId = signal<string>('');
  subscriptionId = signal<string | null>(null);

  telegramConnections = signal<TelegramConnectionResDto[]>([]);
  databases = signal<DataBaseListItemRes[]>([]);

  backendErrors = signal<CustomError[]>([]);
  fieldErrors = signal<Record<string, string>>({});

  scheduleOptions = SCHEDULE_TYPE_OPTIONS;
  dayOfWeekOptions = DAY_OF_WEEK_OPTIONS;

  databaseOptions = computed<SelectOption<string>[]>(() =>
    this.databases()
      .filter(database => database.id)
      .map(database => ({
        label: database.name || database.id || 'Database',
        value: database.id as string
      }))
  );

  telegramOptions = computed<SelectOption<string>[]>(() =>
    this.telegramConnections().map(connection => ({
      label: connection.isConnected ? connection.chatId : `${connection.chatId} (disconnected)`,
      value: connection.id,
      disabled: !connection.isConnected
    }))
  );

  isEditing = computed(() => Boolean(this.subscriptionId()));

  form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    databaseId: ['', Validators.required],
    telegramConnectionId: ['', Validators.required],
    sqlText: ['', Validators.required],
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

    // Check for prefill data from router state
    const navigation = this.router.getCurrentNavigation();
    const prefillData = navigation?.extras?.state?.['prefill'] as { sqlText?: string; name?: string } | undefined;

    this.route.paramMap
      .pipe(
        tap(params => {
          this.projectId.set(params.get('projectId') || '');
          this.subscriptionId.set(params.get('id'));
          this.loading.set(true);
          this.backendErrors.set([]);
          this.fieldErrors.set({});
          this.accessDenied.set(false);
          this.form.enable({emitEvent: false});
        }),
        switchMap(() => {
          const projectId = this.projectId();
          if (!projectId) {
            this.loading.set(false);
            return of(null);
          }
          const subscriptionId = this.subscriptionId();
          const databaseRequest$ = this.dataBaseService.list(projectId)
            .pipe(catchError(() => of([] as DataBaseListItemRes[])));
          const telegramRequest$ = this.subscriptionsApi.listTelegramConnections(projectId);
          const subscriptionRequest$ = subscriptionId
            ? this.subscriptionsApi.getById(projectId, subscriptionId)
            : of(null as SubscriptionResDto | null);

          return forkJoin({
            databases: databaseRequest$,
            telegrams: telegramRequest$,
            subscription: subscriptionRequest$
          }).pipe(
            tap(({databases, telegrams, subscription}) => {
              this.databases.set(databases);
              this.telegramConnections.set(telegrams);
              if (subscription) {
                this.applySubscription(subscription);
              } else {
                this.form.reset({
                  name: '',
                  databaseId: '',
                  telegramConnectionId: '',
                  sqlText: '',
                  scheduleType: SubscriptionScheduleType.IntervalMinutes,
                  intervalMinutes: null,
                  timeOfDay: '',
                  dayOfWeek: null,
                  timezone: 'Asia/Baku',
                  isEnabled: true,
                  dedupEnabled: true
                });

                // Apply prefill data if available (only on create, not edit)
                if (prefillData) {
                  this.form.patchValue({
                    sqlText: prefillData.sqlText || '',
                    name: prefillData.name || ''
                  });
                }
              }
              this.updateScheduleValidators(Number(this.form.get('scheduleType')?.value));
            }),
            catchError(error => {
              this.handleError(error);
              return of(null);
            }),
            finalize(() => this.loading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.backendErrors.set([]);
    this.fieldErrors.set({});
    const payload = this.buildPayload();
    this.saving.set(true);

    const request$ = this.isEditing()
      ? this.subscriptionsApi.update(projectId, this.subscriptionId() as string, payload as UpdateSubscriptionReqDto)
      : this.subscriptionsApi.create(projectId, payload as CreateSubscriptionReqDto);

    request$
      .pipe(
        tap(response => {
          this.messageService.add({
            severity: 'success',
            summary: 'Saved',
            detail: 'Subscription saved successfully.'
          });
          if (this.isEditing()) {
            this.applySubscription(response);
          } else {
            this.router.navigate(['/projects', projectId, 'subscriptions', response.id, 'edit']);
          }
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  test(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }
    this.backendErrors.set([]);
    this.fieldErrors.set({});
    this.testing.set(true);

    const request$ = this.isEditing()
      ? this.subscriptionsApi.test(projectId, this.subscriptionId() as string)
      : this.subscriptionsApi.create(projectId, this.buildPayload()).pipe(
        switchMap(response =>
          this.subscriptionsApi.test(projectId, response.id).pipe(
            tap(() => {
              this.subscriptionId.set(response.id);
              this.router.navigate(['/projects', projectId, 'subscriptions', response.id, 'edit']);
            })
          )
        )
      );

    request$
      .pipe(
        tap(result => {
          if (result) {
            this.messageService.add({
              severity: result.status === 1 ? 'success' : 'warn',
              summary: 'Test completed',
              detail: `Test finished with status: ${result.status === 1 ? 'Success' : 'Needs attention'}.`
            });
          }
        }),
        catchError(error => {
          this.handleError(error);
          return of(null);
        }),
        finalize(() => this.testing.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  cancel(): void {
    const projectId = this.projectId();
    this.router.navigate(['/projects', projectId, 'subscriptions']);
  }

  getControlError(controlName: string): string | null {
    const control = this.form.get(controlName);
    if (!control || !control.touched || !control.errors) {
      return this.fieldErrors()[controlName] || null;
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
    return this.fieldErrors()[controlName] || null;
  }

  private buildPayload(): CreateSubscriptionReqDto {
    const value = this.form.getRawValue();
    const scheduleType = Number(value.scheduleType);
    const intervalMinutes = scheduleType === SubscriptionScheduleType.IntervalMinutes
      ? value.intervalMinutes
      : null;
    const timeOfDayMinutes = scheduleType === SubscriptionScheduleType.DailyAt ||
      scheduleType === SubscriptionScheduleType.WeeklyAt
      ? hhmmToMinutes(value.timeOfDay)
      : null;
    const dayOfWeek = scheduleType === SubscriptionScheduleType.WeeklyAt
      ? value.dayOfWeek
      : null;

    return {
      name: value.name || '',
      sqlText: value.sqlText || '',
      databaseId: value.databaseId || '',
      telegramConnectionId: value.telegramConnectionId || '',
      scheduleType,
      intervalMinutes,
      timeOfDayMinutes,
      dayOfWeek,
      timezone: value.timezone || 'Asia/Baku',
      isEnabled: value.isEnabled ?? true,
      dedupEnabled: value.dedupEnabled ?? true
    };
  }

  private applySubscription(subscription: SubscriptionResDto): void {
    this.form.patchValue({
      name: subscription.name,
      databaseId: subscription.databaseId,
      telegramConnectionId: subscription.telegramConnectionId,
      sqlText: subscription.sqlText,
      scheduleType: subscription.scheduleType,
      intervalMinutes: subscription.intervalMinutes,
      timeOfDay: minutesToHhmm(subscription.timeOfDayMinutes),
      dayOfWeek: subscription.dayOfWeek,
      timezone: subscription.timezone || 'Asia/Baku',
      isEnabled: subscription.isEnabled,
      dedupEnabled: subscription.dedupEnabled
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

  private handleError(error: unknown): void {
    const parsed = parseBackendErrors(error);
    this.backendErrors.set(parsed);
    const fieldErrors: Record<string, string> = {};

    parsed.forEach(item => {
      if (item.errorCode === 119) {
        fieldErrors['sqlText'] = item.message || 'SQL is invalid.';
      }
      if (item.errorCode === 125) {
        fieldErrors['telegramConnectionId'] = item.message || 'Telegram connection is not connected.';
      }
      if (item.errorCode === 107) {
        this.accessDenied.set(true);
        this.form.disable({emitEvent: false});
      }
    });

    this.fieldErrors.set(fieldErrors);
    const message = getPrimaryErrorMessage(parsed) || 'Something went wrong. Please try again.';
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message
    });
  }
}
