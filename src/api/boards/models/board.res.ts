export interface BoardRes {
  id: string | null;
  projectId: string | null;
  name: string | null;
  isPublic: boolean;
  publicToken: string | null;
  createdAt: string;
  updatedAt: string;
}
