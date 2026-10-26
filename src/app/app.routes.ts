import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'inicio',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
    data: { title: 'Inicio', subtitle: 'Resumen del mes' },
  },
  {
    path: 'dte',
    loadComponent: () => import('./features/dte/dte.page').then((m) => m.DtePage),
    data: { title: 'DTE', subtitle: 'Documentos tributarios' },
  },
  {
    path: 'cobros',
    loadComponent: () => import('./features/cobros/cobros.page').then((m) => m.CobrosPage),
    data: { title: 'Cobros', subtitle: 'Cuentas por cobrar' },
  },
  {
    path: 'ajustes',
    loadComponent: () => import('./features/ajustes/ajustes.page').then((m) => m.AjustesPage),
    data: { title: 'Ajustes', subtitle: '' },
  },
  { path: '**', redirectTo: 'inicio' },
];
