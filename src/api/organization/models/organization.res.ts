import {Role} from '@shared/enums/role.enum';

export interface OrganizationRes {
  id: string;
  name: string;
  members: OrganizationResMember[];
}

export interface OrganizationResMember {
  userId: string;
  name: string;
  surname: string;
  role: Role,
  avatarUrl: string;
}
