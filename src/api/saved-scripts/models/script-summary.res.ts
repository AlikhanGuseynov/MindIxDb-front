import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

export interface ScriptSummaryRes {
  id: string;
  name: string;
  description: string;
  visibility: SavedScriptVisibilityEnum;
  updatedAt: string;
  projectId: string;
  projectName: string;
  lastExecutedAt: string;
}
