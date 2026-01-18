export interface SchemaPublishedVersionRes {
  id: number;
  databaseId: number;
  versionNumber: number;
  publishedByUserId: string;
  publishedAtUtc: string;
  comment: string | null;
}
