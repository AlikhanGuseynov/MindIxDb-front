import {Routes} from '@angular/router';

export const boardsRoutes: Routes = [
  {
    path: 'organization/:orgId/project/:projectId/boards',
    loadComponent: () => import('./pages/boards-list-page/boards-list-page.component').then(c => c.BoardsListPageComponent),
    data: {title: 'Boards'}
  },
  {
    path: 'organization/:orgId/project/:projectId/boards/:boardId',
    loadComponent: () => import('./pages/board-editor-page/board-editor-page.component').then(c => c.BoardEditorPageComponent),
    data: {title: 'Board'}
  }
];
