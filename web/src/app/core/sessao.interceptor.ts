import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessaoService } from './sessao.service';

/** Envia o login do vendedor em toda chamada e, se ele venceu, leva para entrar de novo. */
export const sessaoInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const sessao = inject(SessaoService);
  const router = inject(Router);
  const token = sessao.token();

  if (!token) return proximo(requisicao);

  return proximo(requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status === 401) {
        sessao.sair();
        void router.navigate(['/vendedor/entrar'], { queryParams: { venceu: 1 } });
      }
      return throwError(() => erro);
    }),
  );
};
