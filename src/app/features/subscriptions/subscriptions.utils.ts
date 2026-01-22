import {HttpErrorResponse} from '@angular/common/http';
import {
  CustomError,
  SubscriptionResDto,
  SubscriptionRunStatus,
  SubscriptionScheduleType,
  SubscriptionRunSentAs
} from '@api/subscriptions/subscriptions.models';

export const DAY_OF_WEEK_OPTIONS = [
  {label: 'Sunday', value: 0},
  {label: 'Monday', value: 1},
  {label: 'Tuesday', value: 2},
  {label: 'Wednesday', value: 3},
  {label: 'Thursday', value: 4},
  {label: 'Friday', value: 5},
  {label: 'Saturday', value: 6}
];

export const SCHEDULE_TYPE_OPTIONS = [
  {label: 'Interval', value: SubscriptionScheduleType.IntervalMinutes},
  {label: 'Daily', value: SubscriptionScheduleType.DailyAt},
  {label: 'Weekly', value: SubscriptionScheduleType.WeeklyAt}
];

export function minutesToHhmm(minutes: number | null): string {
  if (minutes === null || Number.isNaN(minutes)) {
    return '';
  }
  const normalized = Math.max(0, Math.min(1439, Math.floor(minutes)));
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

export function hhmmToMinutes(value: string | null): number | null {
  if (!value) {
    return null;
  }
  const [hours, mins] = value.split(':').map(Number);
  if (Number.isNaN(hours) || Number.isNaN(mins)) {
    return null;
  }
  return hours * 60 + mins;
}

export function scheduleSummary(subscription: SubscriptionResDto): string {
  const timezone = subscription.timezone ? ` (${subscription.timezone})` : '';
  switch (subscription.scheduleType) {
    case SubscriptionScheduleType.IntervalMinutes:
      return subscription.intervalMinutes ? `Every ${subscription.intervalMinutes} minutes` : 'Interval schedule';
    case SubscriptionScheduleType.DailyAt: {
      const timeLabel = minutesToHhmm(subscription.timeOfDayMinutes);
      return timeLabel ? `Daily at ${timeLabel}${timezone}` : 'Daily schedule';
    }
    case SubscriptionScheduleType.WeeklyAt: {
      const dayLabel = DAY_OF_WEEK_OPTIONS.find(day => day.value === subscription.dayOfWeek)?.label ?? 'Weekly';
      const timeLabel = minutesToHhmm(subscription.timeOfDayMinutes);
      return timeLabel ? `Weekly on ${dayLabel} at ${timeLabel}${timezone}` : `Weekly on ${dayLabel}`;
    }
    default:
      return 'Schedule';
  }
}

export function getRunStatusLabel(status: number | null): string {
  switch (status) {
    case SubscriptionRunStatus.Success:
      return 'Success';
    case SubscriptionRunStatus.Failed:
      return 'Failed';
    case SubscriptionRunStatus.Skipped:
      return 'Skipped';
    case SubscriptionRunStatus.DedupSkipped:
      return 'No changes';
    default:
      return 'Never';
  }
}

export function getRunStatusSeverity(status: number | null): 'success' | 'danger' | 'warning' | 'info' {
  switch (status) {
    case SubscriptionRunStatus.Success:
      return 'success';
    case SubscriptionRunStatus.Failed:
      return 'danger';
    case SubscriptionRunStatus.Skipped:
      return 'warning';
    case SubscriptionRunStatus.DedupSkipped:
      return 'info';
    default:
      return 'info';
  }
}

export function getSentAsLabel(sentAs: number | null): string {
  switch (sentAs) {
    case SubscriptionRunSentAs.Text:
      return 'Text';
    case SubscriptionRunSentAs.Csv:
      return 'CSV';
    default:
      return '—';
  }
}

export function parseBackendErrors(error: unknown): CustomError[] {
  if (!error) {
    return [];
  }
  if (error instanceof HttpErrorResponse) {
    if (Array.isArray(error.error)) {
      return error.error as CustomError[];
    }
  }
  const maybeError = error as {error?: unknown};
  if (Array.isArray(maybeError?.error)) {
    return maybeError.error as CustomError[];
  }
  if (Array.isArray(error)) {
    return error as CustomError[];
  }
  return [];
}

export function getPrimaryErrorMessage(errors: CustomError[]): string | null {
  if (!errors.length) {
    return null;
  }
  const message = errors[0]?.message || errors[0]?.error;
  return message || null;
}
