import {Routes} from '@angular/router';

export const scriptsRoutes: Routes = [
  {
    path: 'scripts',
    loadComponent: () => import('./pages/scripts-overview-page/scripts-overview-page.component').then(c => c.ScriptsOverviewPageComponent),
    data: {title: 'Scripts'}
  }
];
