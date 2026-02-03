export interface UserChatListItemRes {
  id: string;
  name: string;
  accessType: number;
  createdAt: string;
  databaseId: string | null;
  organizationId: string;
  organizationName: string;
  projectId: string;
  projectName: string;
}
