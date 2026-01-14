import {Routes} from '@angular/router';

export const scriptsRoutes: Routes = [
  {
    path: 'scripts',
    loadComponent: () => import('./pages/scripts-overview-page/scripts-overview-page.component').then(c => c.ScriptsOverviewPageComponent)
  },
  {
    path: 'projects/:projectId/scripts',
    loadComponent: () => import('./pages/project-scripts-page/project-scripts-page.component').then(c => c.ProjectScriptsPageComponent)
  }
];
