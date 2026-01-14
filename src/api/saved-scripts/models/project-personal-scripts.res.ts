import {ScriptSummaryRes} from '@api/saved-scripts/models/script-summary.res';

export interface ProjectPersonalScriptsRes {
  createdByMe: ScriptSummaryRes[] | null;
  sharedWithMe: ScriptSummaryRes[] | null;
}
