import { Injectable, signal } from '@angular/core';
import { gravar, ler } from './armazenamento';
import { Pedido } from './modelos';

export type PedidoGuardado = Pick<Pedido, 'codigo' | 'numero' | 'totalCentavos' | 'criadoEm'>;

const CHAVE_NO_NAVEGADOR = 'catalogo.meus-pedidos';

/** Pedidos feitos neste navegador, para o cliente achar a compra sem precisar de conta. */
@Injectable({ providedIn: 'root' })
export class MeusPedidosService {
  private readonly lista = signal<PedidoGuardado[]>(ler(CHAVE_NO_NAVEGADOR, [], Array.isArray));

  readonly pedidos = this.lista.asReadonly();

  guardar({ codigo, numero, totalCentavos, criadoEm }: Pedido): void {
    const outros = this.lista().filter((pedido) => pedido.codigo !== codigo);
    this.lista.set([{ codigo, numero, totalCentavos, criadoEm }, ...outros]);
    gravar(CHAVE_NO_NAVEGADOR, this.lista());
  }
}
