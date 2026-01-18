import {SchemaChangeTargetType} from '@api/data-base/models/schema-change-target-type.enum';
import {SchemaChangeProperty} from '@api/data-base/models/schema-change-property.enum';
import {ReferenceChange} from '@api/data-base/models/reference-change';

export interface AddSchemaChangeReq {
  targetType: SchemaChangeTargetType;
  tableId: number;
  columnId: number | null;
  property: SchemaChangeProperty;
  newValue: string | null;
  reference: ReferenceChange | null;
}
