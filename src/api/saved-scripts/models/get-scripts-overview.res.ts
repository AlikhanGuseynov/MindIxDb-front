import {ProjectScriptsGroupRes} from '@api/saved-scripts/models/project-scripts-group.res';
import {OverviewCountsRes} from '@api/saved-scripts/models/overview-counts.res';

export interface GetScriptsOverviewRes {
  projects: ProjectScriptsGroupRes[] | null;
  totalCounts: OverviewCountsRes;
}
