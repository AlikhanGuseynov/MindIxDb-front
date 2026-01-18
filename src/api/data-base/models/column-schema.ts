export interface ColumnSchema {
  id: number;
  name: string | null;
  type: string | null;
  description: string | null;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  referenceTableId: number | null;
  referenceColumnId: number | null;
}
