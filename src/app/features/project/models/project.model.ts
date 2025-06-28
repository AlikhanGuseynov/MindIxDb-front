export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectScript {
  id: string;
  name: string;
  description: string;
  linkedTableId?: string;
  linkedTableName?: string;
  lastUpdate: Date;
  sqlCode: string;
  projectId: string;
}

export interface ProjectChat {
  id: string;
  name: string;
  messageCount: number;
  accessType: 'Private' | 'Shared' | 'Public';
  projectId: string;
  createdAt: Date;
}
