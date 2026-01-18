import {Viewport} from '@api/data-base/models/viewport';
import {NodePos} from '@api/data-base/models/node-pos';

export interface LayoutRes {
  viewport: Viewport;
  nodes: NodePos[] | null;
}
