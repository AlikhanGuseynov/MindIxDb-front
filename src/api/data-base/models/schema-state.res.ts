import {ForkInfo} from '@api/data-base/models/fork-info';
import {DraftInfo} from '@api/data-base/models/draft-info';
import {TableSchema} from '@api/data-base/models/table-schema';
import {Viewport} from '@api/data-base/models/viewport';
import {NodePos} from '@api/data-base/models/node-pos';

export interface SchemaStateRes {
  mode: string | null;
  globalVersionNumber: number;
  fork: ForkInfo;
  draft: DraftInfo;
  schema: TableSchema[] | null;
  viewport: Viewport;
  nodes: NodePos[] | null;
  userDraftLayoutExists: boolean;
}
