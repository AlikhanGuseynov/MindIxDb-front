export enum SubscriptionScheduleType {
  IntervalMinutes = 1,
  DailyAt = 2,
  WeeklyAt = 3
}

export enum SubscriptionRunStatus {
  Success = 1,
  Failed = 2,
  Skipped = 3,
  DedupSkipped = 4
}

export enum SubscriptionRunSentAs {
  Text = 1,
  Csv = 2
}

export interface TelegramConnectionResDto {
  id: string;
  chatId: string;
  isConnected: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface CreateSubscriptionReqDto {
  name: string;
  sqlText: string;
  databaseId: string;
  telegramConnectionId: string;
  scheduleType: number;
  intervalMinutes: number | null;
  timeOfDayMinutes: number | null;
  dayOfWeek: number | null;
  timezone?: string | null;
  isEnabled?: boolean;
  dedupEnabled?: boolean;
}

export interface UpdateSubscriptionReqDto {
  name: string;
  sqlText: string;
  databaseId: string;
  telegramConnectionId: string;
  scheduleType: number;
  intervalMinutes: number | null;
  timeOfDayMinutes: number | null;
  dayOfWeek: number | null;
  timezone?: string | null;
  isEnabled?: boolean;
  dedupEnabled?: boolean;
}

export interface CreateSubscriptionFromMessageReqDto {
  messageId: string;
  name: string | null;
  telegramConnectionId: string;
  databaseId: string | null;
  scheduleType: number;
  intervalMinutes: number | null;
  timeOfDayMinutes: number | null;
  dayOfWeek: number | null;
  timezone: string | null;
  isEnabled?: boolean;
  dedupEnabled?: boolean;
}

export interface SubscriptionResDto {
  id: string;
  projectId: string;
  databaseId: string;
  telegramConnectionId: string;
  name: string;
  sqlText: string;
  scheduleType: number;
  intervalMinutes: number | null;
  timeOfDayMinutes: number | null;
  dayOfWeek: number | null;
  timezone: string;
  isEnabled: boolean;
  dedupEnabled: boolean;
  lastRunAtUtc: string | null;
  nextRunAtUtc: string | null;
  lastRunStatus: number | null;
  lastRunRows: number | null;
  lastRunError: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface SubscriptionSafeResDto {
  id: string;
  projectId: string;
  databaseId: string;
  telegramConnectionId: string;
  name: string;
  scheduleType: number;
  intervalMinutes: number | null;
  timeOfDayMinutes: number | null;
  dayOfWeek: number | null;
  timezone: string;
  isEnabled: boolean;
  dedupEnabled: boolean;
  lastRunAtUtc: string | null;
  nextRunAtUtc: string | null;
  lastRunStatus: number | null;
  lastRunRows: number | null;
  lastRunError: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface SubscriptionRunResDto {
  id: number;
  subscriptionId: string;
  startedAtUtc: string;
  finishedAtUtc: string | null;
  status: number;
  rows: number | null;
  resultHash: string | null;
  error: string | null;
  sentAs: number | null;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface CustomError {
  errorCode: number;
  error: string;
  message: string;
}
