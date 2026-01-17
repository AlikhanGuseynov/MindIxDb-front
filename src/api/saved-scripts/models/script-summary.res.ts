import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

export interface ScriptSummaryRes {
  id: string | null;
  name: string | null;
  description: string | null;
  visibility: SavedScriptVisibilityEnum;
  updatedAt: string;
  projectId: string;
  projectName: string;
  lastExecutedAt: string | null;
}
