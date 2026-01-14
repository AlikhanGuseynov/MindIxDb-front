import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

export interface SavedScriptSearchItemRes {
  id: string | null;
  name: string | null;
  description: string | null;
  visibility: SavedScriptVisibilityEnum;
}
