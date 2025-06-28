import {Role} from '@shared/enums/role.enum';

export interface ProjectRes {
  id: string;
  name: string;
  description: string;
  organizationId: string;
  members: ProjectResMembers[];
}

export interface ProjectResMembers {
  userId: string;
  name: string;
  surname: string;
  role: Role
  avatarUrl: string;
}
