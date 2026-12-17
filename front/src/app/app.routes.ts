import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'pollutions' },
  {
    path: 'pollutions',
    loadChildren: () => import('./pollution.routes').then((m) => m.POLLUTION_ROUTES),
  },
  {
    path: 'favoris',
    loadComponent: () => import('./favorites-page/favorites-page').then((m) => m.FavoritesPage),
    title: 'Mes favoris',
  },
  {
    path: 'users',
    canActivate: [authGuard],
    loadComponent: () => import('./user-list/user-list').then((m) => m.UserList),
    title: 'Utilisateurs',
  },
  {
    path: 'signup',
    canActivate: [guestGuard],
    loadComponent: () => import('./signup-form/signup-form').then((m) => m.SignupForm),
    title: 'Inscription',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./login-form/login-form').then((m) => m.LoginForm),
    title: 'Connexion',
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found').then((m) => m.NotFound),
    title: 'Page introuvable',
  },
];
