import { Injectable, computed, signal } from '@angular/core';
import { gravar, ler } from './armazenamento';
import { novaChave } from './nova-chave';

export interface ItemDoCarrinho {
  produtoId: number;
  quantidade: number;
}

interface Carrinho {
  /** Identifica este pedido em montagem. A API usa para não gravar o mesmo pedido duas vezes. */
  chave: string;
  itens: ItemDoCarrinho[];
}

const CHAVE_NO_NAVEGADOR = 'catalogo.carrinho';

/**
 * O pedido em montagem. Guarda só o produto e a quantidade: preço e estoque vêm
 * sempre da API, para nunca mostrar um valor velho.
 */
@Injectable({ providedIn: 'root' })
export class CarrinhoService {
  private readonly estado = signal<Carrinho>(lerCarrinho());

  readonly itens = computed(() => this.estado().itens);
  readonly chave = computed(() => this.estado().chave);
  readonly totalDeItens = computed(() =>
    this.itens().reduce((soma, item) => soma + item.quantidade, 0),
  );

  constructor() {
    // O evento só dispara nas outras abas: assim todas mostram o mesmo pedido.
    window.addEventListener('storage', (evento) => {
      if (evento.key === CHAVE_NO_NAVEGADOR) this.estado.set(lerCarrinho());
    });
  }

  quantidadeDe(produtoId: number): number {
    return this.itens().find((item) => item.produtoId === produtoId)?.quantidade ?? 0;
  }

  /** Soma ao que já está no pedido. Devolve o motivo quando não dá para adicionar. */
  adicionar(produto: { id: number; estoque: number }, quantidade: number): string | null {
    const atual = this.quantidadeDe(produto.id);

    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      return 'Escolha pelo menos 1 unidade.';
    }
    if (atual + quantidade > produto.estoque) {
      return atual > 0
        ? `Seu pedido já tem ${atual} e o estoque é de ${produto.estoque}.`
        : `Temos só ${produto.estoque} em estoque.`;
    }

    this.alterar(produto.id, atual + quantidade);
    return null;
  }

  alterar(produtoId: number, quantidade: number): void {
    const existe = this.quantidadeDe(produtoId) > 0;
    this.salvar(
      existe
        ? this.itens().map((item) =>
            item.produtoId === produtoId ? { produtoId, quantidade } : item,
          )
        : [...this.itens(), { produtoId, quantidade }],
    );
  }

  remover(produtoId: number): void {
    this.salvar(this.itens().filter((item) => item.produtoId !== produtoId));
  }

  limpar(): void {
    this.salvar([]);
  }

  /** Pedido diferente, chave nova. Só repetir o envio do mesmo pedido usa a mesma chave. */
  private salvar(itens: ItemDoCarrinho[]): void {
    this.estado.set({ chave: novaChave(), itens });
    gravar(CHAVE_NO_NAVEGADOR, this.estado());
  }
}

function lerCarrinho(): Carrinho {
  const vazio: Carrinho = { chave: novaChave(), itens: [] };
  return ler(CHAVE_NO_NAVEGADOR, vazio, (valor) => {
    const carrinho = valor as Partial<Carrinho> | null;
    return (
      typeof carrinho?.chave === 'string' &&
      Array.isArray(carrinho.itens) &&
      carrinho.itens.every(
        (item) =>
          Number.isInteger(item?.produtoId) &&
          Number.isInteger(item.quantidade) &&
          item.quantidade > 0,
      )
    );
  });
}
