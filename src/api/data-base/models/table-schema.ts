import {ColumnSchema} from './column-schema';
import {TableUi} from './table-ui';

export interface TableSchema {
  id: number;
  name: string | null;
  displayName: string | null;
  description: string | null;
  ui: TableUi;
  columns: ColumnSchema[] | null;
}
