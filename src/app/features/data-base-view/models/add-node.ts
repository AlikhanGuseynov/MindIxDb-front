export interface AddNode {
  id: 1;
  name: string;
  data: DeleteNodeData;
  class: string;
  html: string;
  typenode: false;
  inputs: {};
  outputs: {};
  pos_x: number;
  pos_y: number;
}

export interface DeleteNodeData {
  tableName: 'users',
  columns: DeleteNodColumns[]
}

export interface DeleteNodColumns {
  name: string;
  type: string;
}
