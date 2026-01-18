export interface ForkInfo {
  exists: boolean;
  baseVersionNumber: number | null;
  isOutdated: boolean | null;
  updatedAtUtc: string | null;
}
