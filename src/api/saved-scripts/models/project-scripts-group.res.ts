import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';

export interface ProjectScriptsGroupRes {
  project: ProjectSummaryRes | null;
  personal: ProjectPersonalScriptsRes | null;
  projectWide: ScriptSummaryRes[] | null;
  counts: ScriptGroupCountsRes | null;
}

export interface ProjectSummaryRes {
  id: string | null;
  name: string | null;
}

export interface ProjectPersonalScriptsRes {
  createdByMe: ScriptSummaryRes[] | null;
  sharedWithMe: ScriptSummaryRes[] | null;
}

export interface ScriptSummaryRes {
  id: string | null;
  name: string | null;
  description: string | null;
  visibility: SavedScriptVisibilityEnum;
  updatedAt: string;
  lastExecutedAt: string | null;
}

export interface ScriptGroupCountsRes {
  createdByMe: number;
  sharedWithMe: number;
  projectWide: number;
}
