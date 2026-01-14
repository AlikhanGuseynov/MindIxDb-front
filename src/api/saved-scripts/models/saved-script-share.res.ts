import {SavedScriptAccessLevelEnum} from '@shared/enums/saved-script-access-level.enum';

export interface SavedScriptShareRes {
  userId: string;
  accessLevel: SavedScriptAccessLevelEnum;
}
