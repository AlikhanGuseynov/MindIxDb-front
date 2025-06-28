import {Role} from '@shared/enums/role.enum';

export class OrganizationRes {
  id = '';
  name = '';
  description = '';
  createdAt = '';
  members: OrganizationResMember[] = [];
}

export interface OrganizationResMember {
  userId: string;
  name: string;
  surname: string;
  role: Role,
  avatarUrl: string;
}
