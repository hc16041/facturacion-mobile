import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/login/login.page').then((m) => m.LoginPage),
    data: { title: 'Ingresar', subtitle: '', fullscreen: true },
  },
  {
    path: 'inicio',
    canActivate: [authGuard],
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
    data: { title: 'Inicio', subtitle: 'Resumen del mes' },
  },
  {
    path: 'dte',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dte/dte.page').then((m) => m.DtePage),
    data: { title: 'DTE', subtitle: 'Documentos tributarios' },
  },
  {
    path: 'facturar',
    canActivate: [authGuard],
    loadComponent: () => import('./features/facturar/facturar.page').then((m) => m.FacturarPage),
    data: { title: 'Facturar', subtitle: 'Factura de consumidor final' },
  },
  {
    path: 'cobros',
    canActivate: [authGuard],
    loadComponent: () => import('./features/cobros/cobros.page').then((m) => m.CobrosPage),
    data: { title: 'Cobros', subtitle: 'Cuentas por cobrar' },
  },
  {
    path: 'ajustes',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ajustes/ajustes.page').then((m) => m.AjustesPage),
    data: { title: 'Ajustes', subtitle: '' },
  },
  { path: '**', redirectTo: 'inicio' },
];
