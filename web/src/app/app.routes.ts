import { Routes } from '@angular/router';
import { vendedorGuard } from './core/vendedor.guard';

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
    path: 'pedido',
    title: 'Seu pedido | Pé de Serra',
    loadComponent: () => import('./paginas/pedido/pedido').then((m) => m.PaginaDoPedido),
  },
  {
    path: 'pedido/revisao',
    title: 'Revisar pedido | Pé de Serra',
    loadComponent: () => import('./paginas/revisao/revisao').then((m) => m.Revisao),
  },
  {
    path: 'pedidos/:codigo',
    title: 'Pedido | Pé de Serra',
    loadComponent: () => import('./paginas/pedido-feito/pedido-feito').then((m) => m.PedidoFeito),
  },
  {
    path: 'meus-pedidos',
    title: 'Meus pedidos | Pé de Serra',
    loadComponent: () => import('./paginas/meus-pedidos/meus-pedidos').then((m) => m.MeusPedidos),
  },
  {
    path: 'vendedor/entrar',
    title: 'Entrar como vendedor | Pé de Serra',
    loadComponent: () => import('./paginas/entrar/entrar').then((m) => m.Entrar),
  },
  {
    path: 'vendedor/pedidos',
    title: 'Pedidos | Pé de Serra',
    canActivate: [vendedorGuard],
    loadComponent: () =>
      import('./paginas/pedidos-do-vendedor/pedidos-do-vendedor').then((m) => m.PedidosDoVendedor),
  },
  {
    path: '**',
    title: 'Página não encontrada | Pé de Serra',
    loadComponent: () => import('./paginas/nao-encontrada').then((m) => m.NaoEncontrada),
  },
];
