import {Viewport} from '@api/data-base/models/viewport';
import {NodePos} from '@api/data-base/models/node-pos';

export interface UpsertLayoutReq {
  viewport: Viewport;
  nodes: NodePos[] | null;
}
