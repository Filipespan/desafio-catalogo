import type { Prisma } from '@prisma/client';
import { EstoqueInsuficiente, NaoEncontrado } from '../lib/erros';
import type { Paginacao } from '../lib/paginacao';
import { prisma } from '../lib/prisma';
import { calcularPedido, type ItemCalculado, type ItemSolicitado } from './calcular-pedido';

export type DadosDoPedido = {
  chaveIdempotencia: string;
  cliente: { nome: string; telefone: string; email?: string };
  itens: ItemSolicitado[];
  /** Preenchido quando um vendedor monta o pedido para o cliente. */
  vendedorId?: number;
};

/** O que sai na resposta. A chave de idempotência fica de fora de propósito. */
const camposDoPedido = {
  numero: true,
  codigo: true,
  totalCentavos: true,
  clienteNome: true,
  clienteTelefone: true,
  clienteEmail: true,
  criadoEm: true,
  vendedor: { select: { nome: true } },
  itens: {
    select: {
      produtoId: true,
      nomeProduto: true,
      precoCentavos: true,
      quantidade: true,
      subtotalCentavos: true,
    },
    orderBy: { id: 'asc' },
  },
} satisfies Prisma.PedidoSelect;

/**
 * Grava o pedido uma vez só, mesmo que a pessoa clique duas vezes em finalizar.
 * `novo` diz se este envio criou o pedido ou se ele já existia.
 */
export async function finalizarPedido(dados: DadosDoPedido) {
  const existente = await buscarPelaChave(dados.chaveIdempotencia);
  if (existente) return { pedido: existente, novo: false };

  try {
    return { pedido: await gravarPedido(dados), novo: true };
  } catch (erro) {
    // Dois envios ao mesmo tempo: o outro pode ter gravado enquanto este tentava.
    // Nesse caso a resposta certa é o pedido que já existe, e não o erro.
    const gravadoPeloOutro = await buscarPelaChave(dados.chaveIdempotencia);
    if (gravadoPeloOutro) return { pedido: gravadoPeloOutro, novo: false };
    throw erro;
  }
}

/** Ou grava o pedido, os itens e a baixa do estoque, ou não grava nada. */
function gravarPedido({ chaveIdempotencia, cliente, itens, vendedorId }: DadosDoPedido) {
  return prisma.$transaction(async (tx) => {
    const produtos = await tx.produto.findMany({
      where: { id: { in: itens.map((item) => item.produtoId) } },
    });

    const calculado = calcularPedido(itens, produtos);

    const pedido = await tx.pedido.create({
      data: {
        chaveIdempotencia,
        clienteNome: cliente.nome,
        clienteTelefone: cliente.telefone,
        clienteEmail: cliente.email,
        vendedorId,
        totalCentavos: calculado.totalCentavos,
        itens: { create: calculado.itens },
      },
      select: camposDoPedido,
    });

    await baixarEstoque(tx, calculado.itens);

    return pedido;
  });
}

/**
 * Outra compra pode levar o produto entre a leitura e a baixa. Por isso a baixa
 * confere o estoque de novo, no próprio UPDATE. Se nenhuma linha mudou, faltou
 * estoque, e o erro desfaz a transação inteira.
 */
async function baixarEstoque(tx: Prisma.TransactionClient, itens: ItemCalculado[]) {
  // Sempre na mesma ordem, para dois pedidos não ficarem um esperando o outro.
  const emOrdem = [...itens].sort((a, b) => a.produtoId - b.produtoId);

  for (const { produtoId, nomeProduto, quantidade } of emOrdem) {
    const { count } = await tx.produto.updateMany({
      where: { id: produtoId, estoque: { gte: quantidade } },
      data: { estoque: { decrement: quantidade } },
    });

    if (count === 0) {
      const atual = await tx.produto.findUnique({ where: { id: produtoId } });
      throw new EstoqueInsuficiente({ id: produtoId, nome: nomeProduto }, quantidade, atual?.estoque ?? 0);
    }
  }
}

function buscarPelaChave(chaveIdempotencia: string) {
  return prisma.pedido.findUnique({ where: { chaveIdempotencia }, select: camposDoPedido });
}

export async function buscarPedido(codigo: string) {
  const pedido = await prisma.pedido.findUnique({ where: { codigo }, select: camposDoPedido });
  if (!pedido) throw new NaoEncontrado('Pedido não encontrado. Confira se o link está completo.');
  return pedido;
}

/** Lista para o vendedor. A busca aceita o número do pedido ou parte do nome do cliente. */
export async function listarPedidos({ busca, pagina, porPagina }: Paginacao & { busca?: string }) {
  const where: Prisma.PedidoWhereInput = {};
  if (busca) {
    where.OR = [{ clienteNome: { contains: busca, mode: 'insensitive' } }];
    // Até 9 dígitos cabe no tipo inteiro do banco.
    if (/^#?\d{1,9}$/.test(busca)) where.OR.push({ numero: Number(busca.replace('#', '')) });
  }

  const [total, itens] = await Promise.all([
    prisma.pedido.count({ where }),
    prisma.pedido.findMany({
      where,
      select: camposDoPedido,
      orderBy: { id: 'desc' },
      skip: (pagina - 1) * porPagina,
      take: porPagina,
    }),
  ]);

  return { itens, total, pagina, totalDePaginas: Math.max(1, Math.ceil(total / porPagina)) };
}
