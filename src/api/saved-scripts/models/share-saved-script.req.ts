import {SavedScriptShareUserReq} from '@api/saved-scripts/models/saved-script-share-user.req';

export interface ShareSavedScriptReq {
  addUsers: SavedScriptShareUserReq[] | null;
  removeUsers: string[] | null;
}
