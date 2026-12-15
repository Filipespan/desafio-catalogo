import { httpResource } from '@angular/common/http';
import { Injectable, computed, inject, linkedSignal } from '@angular/core';
import { CarrinhoService } from './carrinho.service';
import { Pagina, Produto } from './modelos';

/**
 * Junta o carrinho (id e quantidade) com os dados atuais dos produtos.
 * O total daqui é só para mostrar: o que vale é o que o servidor calcula ao finalizar.
 *
 * Não é "providedIn: root" de propósito: cada tela cria o seu e busca o estoque de novo.
 */
@Injectable()
export class LinhasDoPedidoService {
  private readonly carrinho = inject(CarrinhoService);

  private readonly resposta = httpResource<Pagina<Produto>>(() => {
    const ids = this.carrinho
      .itens()
      .map((item) => item.produtoId)
      .join(',');
    return ids ? { url: '/api/produtos', params: { ids, porPagina: 50 } } : undefined;
  });

  /** Enquanto busca de novo, mantém os produtos anteriores para a tela não piscar. */
  private readonly produtos = linkedSignal<Produto[] | undefined, Produto[] | undefined>({
    source: () => (this.resposta.hasValue() ? this.resposta.value().itens : undefined),
    computation: (novos, anterior) => novos ?? anterior?.value,
  });

  readonly erro = this.resposta.error;
  readonly carregando = computed(() => this.resposta.isLoading() && !this.produtos());
  readonly atualizando = this.resposta.isLoading;

  readonly linhas = computed(() => {
    const produtos = this.produtos();
    if (!produtos) return [];
    return this.carrinho.itens().map(({ produtoId, quantidade }) => {
      const produto = produtos.find((candidato) => candidato.id === produtoId);
      return {
        produtoId,
        quantidade,
        produto,
        subtotalCentavos: (produto?.precoCentavos ?? 0) * quantidade,
        problema: descreverProblema(produto, quantidade),
      };
    });
  });

  readonly totalCentavos = computed(() =>
    this.linhas().reduce((soma, linha) => soma + linha.subtotalCentavos, 0),
  );
  readonly temProblema = computed(() => this.linhas().some((linha) => linha.problema !== null));

  recarregar(): void {
    this.resposta.reload();
  }
}

function descreverProblema(produto: Produto | undefined, quantidade: number): string | null {
  if (!produto) return 'Este produto saiu do catálogo. Remova para continuar.';
  if (produto.estoque === 0) return 'Este produto esgotou. Remova para continuar.';
  if (quantidade > produto.estoque)
    return `Temos só ${produto.estoque} em estoque. Diminua a quantidade.`;
  return null;
}
