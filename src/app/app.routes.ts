import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'stores',
    loadChildren: () => import('./features/stores/stores.module').then(m => m.StoresModule)
  },
  {
    path: '',
    redirectTo: '/stores',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '/stores'
  }
];
