import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessaoService } from './sessao.service';

/** Só organiza a navegação. Quem protege os dados de verdade é a API. */
export const vendedorGuard: CanActivateFn = () =>
  inject(SessaoService).ehVendedor() || inject(Router).createUrlTree(['/vendedor/entrar']);
