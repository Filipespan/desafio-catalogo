import { Routes } from '@angular/router';

/** Cada tela só é baixada quando a pessoa abre. */
export const routes: Routes = [
  {
    path: '**',
    title: 'Página não encontrada | Pé de Serra',
    loadComponent: () => import('./paginas/nao-encontrada').then((m) => m.NaoEncontrada),
  },
];
