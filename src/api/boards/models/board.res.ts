export interface BoardRes {
  id: string | null;
  name: string | null;
  description: string | null;
  isPublic: boolean;
  publicToken: string | null;
  createdAt: string;
  updatedAt: string;
}
