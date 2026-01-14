import {ProjectScriptsGroupRes} from '@api/saved-scripts/models/project-scripts-group.res';

export interface GetScriptsOverviewRes {
  projects: ProjectScriptsGroupRes[] | null;
  totalCounts: {
    projects: number;
    scripts: number;
  }
}
