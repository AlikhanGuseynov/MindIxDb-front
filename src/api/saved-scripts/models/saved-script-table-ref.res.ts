export interface SavedScriptTableRefRes {
  resultId: string;
  preview: unknown[][] | null;
  previewLimit: number;
  rowCount: number;
  truncated: boolean;
}
