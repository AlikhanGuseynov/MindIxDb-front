export interface DataBaseListItemRes {
  id: string | null;
  name: string | null;
  type: number;
  savedScriptsCount: number;
  schemaUpdatedAt: string | null;
  tablesCount: number;
  subscriptionsCount: number;
}
