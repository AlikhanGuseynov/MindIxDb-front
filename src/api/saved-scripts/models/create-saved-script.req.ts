import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

export class CreateSavedScriptReq {
  databaseId: string | null = null;
  sqlText: string | null = null;
  name: string | null = null;
  description: string | null = null;
  visibility: SavedScriptVisibilityEnum | null = null;
  tags: string[] | null = null;
}
