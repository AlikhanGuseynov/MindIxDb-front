export interface ChangeHistoryRes {
  id: number;
  createdAt: string;
  createdByUserId: string;
  targetType: number;
  tableId: number;
  columnId: number;
  tableName: string;
  columnName: string;
  property: number;
  oldValue: string | null;
  newValue: string | null;
  reference: {
    referenceTableId: number;
    referenceColumnId: number;
  } | null;
}
