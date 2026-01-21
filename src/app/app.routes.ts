import {Routes} from '@angular/router';
import {LoginComponent} from './features/auth/login/login.component';
import {RegisterComponent} from './features/auth/register/register.component';
import {WrapperComponent} from './features/auth/wrapper/wrapper.component';
import {MainWrapperComponent} from './components/layout/main-wrapper/main-wrapper.component';
import {ForgotPasswordComponent} from './features/auth/forgot-password/forgot-password.component';
import {scriptsRoutes} from './features/scripts/scripts.routes';
import {boardsRoutes} from './features/boards/boards.routes';

export const routes: Routes = [
  {
    path: 'b/:token',
    loadComponent: () => import('./features/boards/pages/public-board-view-page/public-board-view-page.component').then(c => c.PublicBoardViewPageComponent)
  },
  {
    path: 'auth',
    component: WrapperComponent,
    children: [
      {path: 'login', component: LoginComponent},
      {path: 'register', component: RegisterComponent},
      {path: 'forgot-password', component: ForgotPasswordComponent},
      {path: '**', redirectTo: 'login'}
    ]
  },
  {
    path: '',
    component: MainWrapperComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/dashboard/dashboard/dashboard.component').then(com => com.DashboardComponent)
      },
      {
        path: 'organization',
        loadComponent: () => import('./features/organization/organization-list/organization-list.component').then(com => com.OrganizationListComponent)
      },
      {
        path: 'organization/:orgId',
        loadComponent: () => import('./features/organization/organization-by-id/organization-by-id.component').then(com => com.OrganizationByIdComponent),
      },
      {
        path: 'organization/:orgId/project/:projectId',
        loadComponent: () => import('./features/project/project-by-id/project-by-id.component').then(com => com.ProjectByIdComponent)
      },
      {
        path: 'organization/:orgId/project/:projectId/data-base/:dataBaseId',
        loadComponent: () => import('./features/data-base-view/data-base-view/data-base-view.component').then(com => com.DataBaseViewComponent)
      },
      {
        path: 'organization/:orgId/project/:projectId/data-base/:dataBaseId',
        loadComponent: () => import('./features/data-base-view/data-base-view/data-base-view.component').then(com => com.DataBaseViewComponent)
      },
      {
        path: 'chat/:chatId',
        loadComponent: () => import('./features/chat/chat/chat.component').then(com => com.ChatComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile-page/profile-page.component').then(com => com.ProfilePageComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings-page.component').then(com => com.SettingsPageComponent)
      },
      ...scriptsRoutes,
      ...boardsRoutes
    ]
  }
];
