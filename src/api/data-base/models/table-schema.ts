import {ColumnSchema} from './column-schema';
import {TableUi} from './table-ui';

export interface TableSchema {
  id: number;
  name: string;
  displayName: string;
  description: string;
  ui: TableUi;
  columns: ColumnSchema[];
}
