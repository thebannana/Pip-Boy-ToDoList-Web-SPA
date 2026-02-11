import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'm-main-screen',
    loadChildren: () => import('./m-main-screen/m-main-screen-module').then(m => m.MMainScreenModule),
  },
  {
    path: '',
    redirectTo: 'm-main-screen/home',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'm-main-screen/home',
    pathMatch: 'full',
  }
];
