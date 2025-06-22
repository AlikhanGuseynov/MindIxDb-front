import {Routes} from '@angular/router';
import {LoginComponent} from './features/auth/login/login.component';
import {RegisterComponent} from './features/auth/register/register.component';
import {WrapperComponent} from './features/auth/wrapper/wrapper.component';

export const routes: Routes = [
  {
    path: 'auth',
    component: WrapperComponent,
    children: [
      {path: 'login', component: LoginComponent},
      {path: 'register', component: RegisterComponent},
      { path: '**', redirectTo: 'login' }
    ]
  }
];
