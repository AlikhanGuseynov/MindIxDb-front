export interface ColumnSchema {
  name: string;
  type: string;
  description: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  referenceTableId: number | null;
  referenceColumnId: number | null;
}
