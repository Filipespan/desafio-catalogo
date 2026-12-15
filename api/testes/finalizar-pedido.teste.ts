import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/lib/prisma';
import { finalizarPedido } from '../src/pedidos/pedidos.servico';
import { criarProduto, dadosDoPedido, estoqueDe, limparBanco } from './auxiliares';

describe('finalizarPedido', () => {
  beforeEach(limparBanco);
  afterAll(() => prisma.$disconnect());

  it('grava o pedido e os itens e baixa o estoque', async () => {
    const cafe = await criarProduto('Café', { precoCentavos: 3490, estoque: 10 });
    const xicara = await criarProduto('Xícara', { precoCentavos: 1999, estoque: 5 });

    const { pedido } = await finalizarPedido(
      dadosDoPedido([
        { produtoId: cafe.id, quantidade: 2 },
        { produtoId: xicara.id, quantidade: 1 },
      ]),
    );

    const gravado = await prisma.pedido.findUniqueOrThrow({
      where: { codigo: pedido.codigo },
      include: { itens: true },
    });
    expect(gravado.totalCentavos).toBe(8979);
    expect(gravado.itens).toHaveLength(2);
    expect(await estoqueDe(cafe.id)).toBe(8);
    expect(await estoqueDe(xicara.id)).toBe(4);
  });

  it('não grava nada quando um dos itens não tem estoque', async () => {
    const cafe = await criarProduto('Café', { estoque: 10 });
    const xicara = await criarProduto('Xícara', { estoque: 1 });

    await expect(
      finalizarPedido(
        dadosDoPedido([
          { produtoId: cafe.id, quantidade: 2 },
          { produtoId: xicara.id, quantidade: 2 },
        ]),
      ),
    ).rejects.toThrow('Estoque insuficiente de Xícara');

    expect(await prisma.pedido.count()).toBe(0);
    expect(await prisma.itemPedido.count()).toBe(0);
    expect(await estoqueDe(cafe.id)).toBe(10);
  });

  it('clicar duas vezes em finalizar cria um pedido só', async () => {
    // Estoque para uma compra: o segundo clique também não pode dizer que esgotou.
    const cafe = await criarProduto('Café', { estoque: 2 });
    const dados = dadosDoPedido([{ produtoId: cafe.id, quantidade: 2 }]);

    const cliques = await Promise.all([finalizarPedido(dados), finalizarPedido(dados), finalizarPedido(dados)]);

    expect(new Set(cliques.map(({ pedido }) => pedido.codigo)).size).toBe(1);
    expect(cliques.filter(({ novo }) => novo)).toHaveLength(1);
    expect(await prisma.pedido.count()).toBe(1);
    expect(await estoqueDe(cafe.id)).toBe(0);
  });

  it('só uma de várias pessoas leva a última unidade', async () => {
    const cafe = await criarProduto('Café', { estoque: 1 });
    const compras = Array.from({ length: 5 }, () =>
      finalizarPedido(dadosDoPedido([{ produtoId: cafe.id, quantidade: 1 }])),
    );

    const resultados = await Promise.allSettled(compras);

    expect(resultados.filter(({ status }) => status === 'fulfilled')).toHaveLength(1);
    expect(await prisma.pedido.count()).toBe(1);
    expect(await estoqueDe(cafe.id)).toBe(0);
  });

  it('o pedido guarda o preço do dia, mesmo se o produto mudar depois', async () => {
    const cafe = await criarProduto('Café', { precoCentavos: 3000 });
    const { pedido } = await finalizarPedido(dadosDoPedido([{ produtoId: cafe.id, quantidade: 1 }]));

    await prisma.produto.update({ where: { id: cafe.id }, data: { precoCentavos: 9000 } });

    const gravado = await prisma.pedido.findUniqueOrThrow({
      where: { codigo: pedido.codigo },
      include: { itens: true },
    });
    expect(gravado.totalCentavos).toBe(3000);
    expect(gravado.itens[0]?.precoCentavos).toBe(3000);
  });
});
