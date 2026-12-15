import { describe, expect, it } from 'vitest';
import { calcularPedido, type ProdutoDoPedido } from '../src/pedidos/calcular-pedido';

const cafe: ProdutoDoPedido = { id: 1, nome: 'Café', precoCentavos: 3490, estoque: 10 };
const xicara: ProdutoDoPedido = { id: 2, nome: 'Xícara', precoCentavos: 1999, estoque: 3 };

describe('calcularPedido', () => {
  it('calcula o subtotal de cada item e o total do pedido', () => {
    const pedido = calcularPedido(
      [
        { produtoId: 1, quantidade: 2 },
        { produtoId: 2, quantidade: 3 },
      ],
      [cafe, xicara],
    );

    expect(pedido.itens.map((item) => item.subtotalCentavos)).toEqual([6980, 5997]);
    expect(pedido.totalCentavos).toBe(12977);
  });

  it('aceita comprar exatamente o que há em estoque', () => {
    expect(calcularPedido([{ produtoId: 2, quantidade: 3 }], [xicara]).totalCentavos).toBe(5997);
  });

  it('recusa quantidade acima do estoque e diz quanto tem', () => {
    expect(() => calcularPedido([{ produtoId: 2, quantidade: 4 }], [xicara])).toThrow(
      'Estoque insuficiente de Xícara: você pediu 4 e temos 3.',
    );
  });

  it('soma o mesmo produto repetido antes de conferir o estoque', () => {
    const repetido = [
      { produtoId: 2, quantidade: 2 },
      { produtoId: 2, quantidade: 2 },
    ];
    expect(() => calcularPedido(repetido, [xicara])).toThrow('você pediu 4 e temos 3');
  });

  it.each([0, -1, 1.5])('recusa a quantidade %s', (quantidade) => {
    expect(() => calcularPedido([{ produtoId: 1, quantidade }], [cafe])).toThrow(
      'A quantidade de Café precisa ser um número inteiro maior que zero.',
    );
  });

  it('recusa produto que não existe', () => {
    expect(() => calcularPedido([{ produtoId: 99, quantidade: 1 }], [cafe])).toThrow(
      'não existe mais no catálogo',
    );
  });

  it('recusa pedido sem itens', () => {
    expect(() => calcularPedido([], [cafe])).toThrow('Adicione pelo menos um produto ao pedido.');
  });
});
