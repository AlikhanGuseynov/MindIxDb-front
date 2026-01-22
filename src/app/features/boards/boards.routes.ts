import {Routes} from '@angular/router';

export const boardsRoutes: Routes = [
  {
    path: 'organization/:orgId/project/:projectId/boards/:boardId',
    loadComponent: () => import('./pages/board-editor-page/board-editor-page.component').then(c => c.BoardEditorPageComponent),
    data: {title: 'Board'}
  }
];
