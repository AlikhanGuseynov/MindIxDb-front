import {UpdateLayoutItemReq} from './update-layout-item.req';

export interface UpdateLayoutBatchReq {
  items: UpdateLayoutItemReq[] | null;
}
