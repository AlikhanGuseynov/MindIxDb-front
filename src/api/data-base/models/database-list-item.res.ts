import {DatabaseTypeEnum} from '@shared/enums/database-type.enum';

export interface DatabaseListItemRes {
  id: string;
  name: string;
  savedScriptsCount: number;
  schemaUpdatedAt: string;
  tablesCount: number;
  type: DatabaseTypeEnum
}
