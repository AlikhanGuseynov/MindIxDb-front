import {DatabaseTypeEnum} from '@shared/enums/database-type.enum';
import {TableSchema} from '@api/data-base/models/table-schema';

export interface DatabaseRes {
  id: string | null;
  name: string | null;
  type: DatabaseTypeEnum;
  host: string | null;
  port: number;
  username: string | null;
  databaseName: string | null;
  tables: TableSchema[] | null;
}
