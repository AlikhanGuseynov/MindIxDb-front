import {SchemaChangeScope} from '@api/data-base/models/schema-change-scope.enum';
import {SchemaChangeTargetType} from '@api/data-base/models/schema-change-target-type.enum';
import {SchemaChangeProperty} from '@api/data-base/models/schema-change-property.enum';

export interface SchemaChangeRes {
  id: number;
  databaseId: number;
  userId: string;
  scope: SchemaChangeScope;
  forkId: number | null;
  basePublishedVersionNumber: number | null;
  targetType: SchemaChangeTargetType;
  targetKey: string | null;
  property: SchemaChangeProperty;
  oldValueJson: string | null;
  newValueJson: string | null;
  isPublished: boolean;
  publishedVersionNumber: number | null;
  isCanceled: boolean;
  createdAtUtc: string;
}
