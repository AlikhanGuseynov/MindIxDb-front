import {ProjectSummaryRes} from '@api/saved-scripts/models/project-summary.res';
import {ProjectPersonalScriptsRes} from '@api/saved-scripts/models/project-personal-scripts.res';
import {ScriptSummaryRes} from '@api/saved-scripts/models/script-summary.res';
import {ScriptGroupCountsRes} from '@api/saved-scripts/models/script-group-counts.res';

export interface ProjectScriptsGroupRes {
  project: ProjectSummaryRes | null;
  personal: ProjectPersonalScriptsRes | null;
  projectWide: ScriptSummaryRes[] | null;
  counts: ScriptGroupCountsRes | null;
}
