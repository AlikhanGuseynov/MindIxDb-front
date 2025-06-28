import {ColumnSchema} from './column-schema';

export interface TableSchema {
  name: string;
  displayName: string;
  description: string;
  columns: ColumnSchema[] | null;
}
