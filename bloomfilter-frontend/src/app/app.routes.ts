import { Routes } from '@angular/router';

/**
 * Route definitions for the application.
 * Each route maps a path to a lazily-loaded component.
 *
 * Note: App shell uses hash-based location strategy (see app.config.ts),
 * so URLs render as http://localhost:4200/#/bloom-filter and
 * http://localhost:4200/#/socket-lobby.
 */
export const routes: Routes = [
  {
    path: 'bloom-filter',
    loadComponent: () =>
      import('./components/bloom-filter-analyzer/bloom-filter-analyzer')
        .then(m => m.BloomFilterAnalyzer),
  },
  {
    path: 'socket-lobby',
    loadComponent: () =>
      import('./components/socket-lobby/socket-lobby')
        .then(m => m.SocketLobby),
  },
  {
    path: '',
    redirectTo: 'bloom-filter',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'bloom-filter',
  },
];
