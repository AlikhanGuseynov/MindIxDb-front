export interface ColumnSchema {
  id: number;
  name: string;
  displayName: string;
  type: string;
  description: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  referenceTableId: number;
  referenceColumnId: number;
}
