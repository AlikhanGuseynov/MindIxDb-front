import {SavedScriptShareRes} from '@api/saved-scripts/models/saved-script-share.res';

export interface ShareSavedScriptRes {
  scriptId: string | null;
  sharedUsers: SavedScriptShareRes[] | null;
}
