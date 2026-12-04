import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Made by Marcel | Frontend Developer',
    loadComponent: () => import('./features/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'about',
    pathMatch: 'full',
    redirectTo: '/#about',
  },
  {
    path: 'experience',
    pathMatch: 'full',
    redirectTo: '/#experience',
  },
  {
    path: 'contact',
    pathMatch: 'full',
    redirectTo: '/#contact',
  },
  {
    path: '404',
    title: 'Page not found | Made by Marcel',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
  {
    path: '**',
    title: 'Page not found | Made by Marcel',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
