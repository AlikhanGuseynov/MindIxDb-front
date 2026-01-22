import {Routes} from '@angular/router';

export const subscriptionsRoutes: Routes = [
  {
    path: 'projects/:projectId/subscriptions',
    loadComponent: () => import('./pages/subscriptions-list-page/subscriptions-list-page.component').then(c => c.SubscriptionsListPageComponent),
    data: {title: 'Subscriptions'}
  },
  {
    path: 'projects/:projectId/subscriptions/new',
    loadComponent: () => import('./pages/subscription-form-page/subscription-form-page.component').then(c => c.SubscriptionFormPageComponent),
    data: {title: 'New Subscription'}
  },
  {
    path: 'projects/:projectId/subscriptions/:id/edit',
    loadComponent: () => import('./pages/subscription-form-page/subscription-form-page.component').then(c => c.SubscriptionFormPageComponent),
    data: {title: 'Edit Subscription'}
  },
  {
    path: 'projects/:projectId/subscriptions/:id/runs',
    loadComponent: () => import('./pages/subscription-runs-page/subscription-runs-page.component').then(c => c.SubscriptionRunsPageComponent),
    data: {title: 'Subscription Runs'}
  }
];
