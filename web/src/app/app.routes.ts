import { Routes } from '@angular/router';

/** Cada tela só é baixada quando a pessoa abre. */
export const routes: Routes = [
  {
    path: '',
    title: 'Catálogo | Pé de Serra',
    loadComponent: () => import('./paginas/catalogo/catalogo').then((m) => m.Catalogo),
  },
  {
    path: 'produtos/:slug',
    title: 'Produto | Pé de Serra',
    loadComponent: () => import('./paginas/produto/produto').then((m) => m.PaginaDoProduto),
  },
  {
    path: '**',
    title: 'Página não encontrada | Pé de Serra',
    loadComponent: () => import('./paginas/nao-encontrada').then((m) => m.NaoEncontrada),
  },
];
