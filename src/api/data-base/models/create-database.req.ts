import {DatabaseTypeEnum} from '@shared/enums/database-type.enum';

export class CreateDatabaseReq {
  name = '';
  type: DatabaseTypeEnum = DatabaseTypeEnum.None;
  host = '';
  port: number | null = null;
  username = '';
  password = '';
  databaseName = '';
}
