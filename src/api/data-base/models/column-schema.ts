export interface ColumnSchema {
  id: number;
  name: string;
  type: string;
  description: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  referenceTableId: number | null;
  referenceColumnId: number | null;
}
