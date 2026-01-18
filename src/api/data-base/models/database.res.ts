import {DatabaseTypeEnum} from '@shared/enums/database-type.enum';

export interface DatabaseRes {
  id: string;
  name: string;
  type: DatabaseTypeEnum;
  host: string;
  port: number;
  username: string;
  databaseName: string;
  savedScriptsCount: number;
  tables: DatabaseResTable[]
}


export interface DatabaseResTable {
  id: number;
  name: string;
  displayName: string;
  description: string;
  columns: DatabaseResColumn[]
}

export interface DatabaseResColumn {
  id: number;
  name: string;
  type: string;
  description: string;
  isPrimaryKey: false,
  isForeignKey: false,
  referenceTableId: number;
  referenceColumnId: number;
}
