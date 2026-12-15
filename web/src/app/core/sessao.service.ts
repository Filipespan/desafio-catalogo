import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { gravar, ler } from './armazenamento';

interface Sessao {
  token: string;
  nome: string;
}

const CHAVE_NO_NAVEGADOR = 'catalogo.vendedor';

/** Diz em qual perfil a pessoa está: com login é vendedor, sem login é cliente. */
@Injectable({ providedIn: 'root' })
export class SessaoService {
  private readonly http = inject(HttpClient);
  private readonly sessao = signal<Sessao | null>(
    ler<Sessao | null>(
      CHAVE_NO_NAVEGADOR,
      null,
      (valor) => typeof (valor as Sessao | null)?.token === 'string',
    ),
  );

  readonly ehVendedor = computed(() => this.sessao() !== null);
  readonly nome = computed(() => this.sessao()?.nome ?? '');
  readonly token = computed(() => this.sessao()?.token ?? null);

  entrar(email: string, senha: string): Observable<Sessao> {
    return this.http
      .post<Sessao>('/api/sessao', { email, senha })
      .pipe(tap((sessao) => this.guardar(sessao)));
  }

  sair(): void {
    this.guardar(null);
  }

  private guardar(sessao: Sessao | null): void {
    this.sessao.set(sessao);
    gravar(CHAVE_NO_NAVEGADOR, sessao);
  }
}
