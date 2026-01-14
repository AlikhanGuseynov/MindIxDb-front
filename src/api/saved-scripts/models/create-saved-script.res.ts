import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

export interface CreateSavedScriptRes {
  id: string | null;
  projectId: string | null;
  databaseId: string | null;
  sqlText: string | null;
  name: string | null;
  description: string | null;
  visibility: SavedScriptVisibilityEnum;
  tags: string[] | null;
  createdAt: string;
  updatedAt: string;
  lastExecutedAt: string | null;
}
