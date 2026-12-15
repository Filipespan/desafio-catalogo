import { DadosInvalidos, EstoqueInsuficiente, NaoEncontrado } from '../lib/erros';

export type ItemSolicitado = { produtoId: number; quantidade: number };

export type ProdutoDoPedido = { id: number; nome: string; precoCentavos: number; estoque: number };

export type ItemCalculado = {
  produtoId: number;
  nomeProduto: string;
  precoCentavos: number;
  quantidade: number;
  subtotalCentavos: number;
};

/**
 * Regras do pedido: quantidade, estoque e total.
 *
 * É uma função pura: recebe os dados e devolve o resultado, sem banco e sem HTTP.
 * O preço vem dos produtos lidos do banco, nunca do que a tela enviou.
 */
export function calcularPedido(
  solicitados: ItemSolicitado[],
  produtos: ProdutoDoPedido[],
): { itens: ItemCalculado[]; totalCentavos: number } {
  if (solicitados.length === 0) {
    throw new DadosInvalidos('Adicione pelo menos um produto ao pedido.');
  }

  const itens = juntarRepetidos(solicitados).map(({ produtoId, quantidade }) => {
    const produto = produtos.find((candidato) => candidato.id === produtoId);

    if (!produto) {
      throw new NaoEncontrado('Um dos produtos não existe mais no catálogo. Remova o item para continuar.');
    }
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new DadosInvalidos(`A quantidade de ${produto.nome} precisa ser um número inteiro maior que zero.`);
    }
    if (quantidade > produto.estoque) {
      throw new EstoqueInsuficiente(produto, quantidade, produto.estoque);
    }

    return {
      produtoId,
      nomeProduto: produto.nome,
      precoCentavos: produto.precoCentavos,
      quantidade,
      subtotalCentavos: produto.precoCentavos * quantidade,
    };
  });

  const totalCentavos = itens.reduce((soma, item) => soma + item.subtotalCentavos, 0);

  return { itens, totalCentavos };
}

/** Sem isto, duas linhas do mesmo produto passariam separadas pela conferência de estoque. */
function juntarRepetidos(itens: ItemSolicitado[]): ItemSolicitado[] {
  const quantidades = new Map<number, number>();
  for (const { produtoId, quantidade } of itens) {
    quantidades.set(produtoId, (quantidades.get(produtoId) ?? 0) + quantidade);
  }
  return [...quantidades].map(([produtoId, quantidade]) => ({ produtoId, quantidade }));
}
