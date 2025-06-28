import {DatabaseTypeEnum} from '@shared/enums/database-type.enum';

export interface DatabaseRes {
  id: string;
  name: string | null;
  type: DatabaseTypeEnum;
  host: string | null;
  port: number;
  username: string | null;
  databaseName: string | null;
}
