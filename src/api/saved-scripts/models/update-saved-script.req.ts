import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

export class UpdateSavedScriptReq {
  name: string | null = null;
  description: string | null = null;
  visibility: SavedScriptVisibilityEnum | null = null;
  tags: string[] | null = null;
}
