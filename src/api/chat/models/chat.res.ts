export interface ChatRes {
  id: string;
  projectId: string;
  organizationId: string;
  databaseId: string | null;
  name: string;
  accessType: number;
  createdAt: string;
}
