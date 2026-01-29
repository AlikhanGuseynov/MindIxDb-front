import {Routes} from '@angular/router';
import {LoginComponent} from './features/auth/login/login.component';
import {RegisterComponent} from './features/auth/register/register.component';
import {WrapperComponent} from './features/auth/wrapper/wrapper.component';
import {MainWrapperComponent} from './components/layout/main-wrapper/main-wrapper.component';
import {ForgotPasswordComponent} from './features/auth/forgot-password/forgot-password.component';
import {scriptsRoutes} from './features/scripts/scripts.routes';
import {boardsRoutes} from './features/boards/boards.routes';
import {subscriptionsRoutes} from './features/subscriptions/subscriptions.routes';
import {environment} from '../environments/environments';

export const routes: Routes = [
  ...(environment.production ? [] : [{
    path: 'dev/ui-sandbox',
    loadComponent: () => import('./dev/ui-sandbox/ui-sandbox.component').then(c => c.UiSandboxComponent),
    data: {title: 'UI Sandbox'}
  }]),
  {
    path: 'b/:token',
    loadComponent: () => import('./features/boards/pages/public-board-view-page/public-board-view-page.component').then(c => c.PublicBoardViewPageComponent),
    data: {title: 'Public Board'}
  },
  {
    path: 'auth',
    component: WrapperComponent,
    children: [
      {path: 'login', component: LoginComponent, data: {title: 'Login'}},
      {path: 'register', component: RegisterComponent, data: {title: 'Register'}},
      {path: 'forgot-password', component: ForgotPasswordComponent, data: {title: 'Forgot Password'}},
      {path: '**', redirectTo: 'login'}
    ]
  },
  {
    path: '',
    component: MainWrapperComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard/dashboard.component').then(com => com.DashboardComponent),
        data: {title: 'Dashboard'}
      },
      {
        path: '',
        loadComponent: () => import('./features/main/main-page/main-page.component').then(com => com.MainPageComponent),
        data: {title: 'Main'}
      },
      {
        path: 'organization',
        loadComponent: () => import('./features/organization/organization-list/organization-list.component').then(com => com.OrganizationListComponent),
        data: {title: 'Organizations'}
      },
      {
        path: 'organization/:orgId',
        loadComponent: () => import('./features/organization/organization-by-id/organization-by-id.component').then(com => com.OrganizationByIdComponent),
        data: {title: 'Organization'}
      },
      {
        path: 'organization/:orgId/project/:projectId',
        loadComponent: () => import('./features/project/project-by-id/project-by-id.component').then(com => com.ProjectByIdComponent),
        data: {title: 'Project'}
      },
      {
        path: 'organization/:orgId/project/:projectId/data-base/:dataBaseId',
        loadComponent: () => import('./features/data-base-view/data-base-view/data-base-view.component').then(com => com.DataBaseViewComponent),
        data: {title: 'Database'}
      },
      {
        path: 'organization/:orgId/project/:projectId/data-base/:dataBaseId',
        loadComponent: () => import('./features/data-base-view/data-base-view/data-base-view.component').then(com => com.DataBaseViewComponent),
        data: {title: 'Database'}
      },
      {
        path: 'chat/:chatId',
        loadComponent: () => import('./features/chat/chat/chat.component').then(com => com.ChatComponent),
        data: {title: 'Chat'}
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile-page/profile-page.component').then(com => com.ProfilePageComponent),
        data: {title: 'Profile'}
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings-page.component').then(com => com.SettingsPageComponent),
        data: {title: 'Settings'}
      },
      ...scriptsRoutes,
      ...boardsRoutes,
      ...subscriptionsRoutes
    ]
  }
];
