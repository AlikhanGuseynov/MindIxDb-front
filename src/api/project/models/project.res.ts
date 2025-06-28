import {Role} from '@shared/enums/role.enum';

export class ProjectRes {
  id = '';
  name = '';
  description = '';
  organizationId = '';
  members: ProjectResMembers[] = [];
}

export interface ProjectResMembers {
  userId: string;
  name: string;
  surname: string;
  role: Role
  avatarUrl: string;
}
