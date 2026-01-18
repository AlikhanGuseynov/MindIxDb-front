import {DatabaseTypeEnum} from '@shared/enums/database-type.enum';

export interface UpdateDatabaseReq {
  name?: string | null;
  type?: DatabaseTypeEnum;
  host?: string | null;
  port?: number | null;
  username?: string | null;
  password?: string | null;
  databaseName?: string | null;
}
