import {ColumnSchema} from './column-schema';

export interface TableSchema {
  name: string;
  id: number;
  displayName: string;
  description: string;
  columns: ColumnSchema[]
}
