import {SavedScriptAccessLevelEnum} from '@shared/enums/saved-script-access-level.enum';

export interface SavedScriptShareUserReq {
  userId: string;
  accessLevel: SavedScriptAccessLevelEnum;
}
