import type { Prisma } from '@prisma/client';
import { NaoEncontrado } from '../lib/erros';
import type { Paginacao } from '../lib/paginacao';
import { prisma } from '../lib/prisma';
import { normalizarParaBusca } from '../lib/texto';

const camposDoProduto = {
  id: true,
  sku: true,
  slug: true,
  nome: true,
  descricao: true,
  precoCentavos: true,
  estoque: true,
  imagem: true,
  categoria: { select: { nome: true, slug: true } },
} satisfies Prisma.ProdutoSelect;

type Filtros = Paginacao & { busca?: string; categoria?: string; ids?: number[] };

export async function listarProdutos({ busca, categoria, ids, pagina, porPagina }: Filtros) {
  const where: Prisma.ProdutoWhereInput = {
    nomeBusca: busca ? { contains: normalizarParaBusca(busca) } : undefined,
    categoria: categoria ? { slug: categoria } : undefined,
    id: ids ? { in: ids } : undefined,
  };

  const [total, itens] = await Promise.all([
    prisma.produto.count({ where }),
    prisma.produto.findMany({
      where,
      select: camposDoProduto,
      orderBy: [{ nome: 'asc' }, { id: 'asc' }],
      skip: (pagina - 1) * porPagina,
      take: porPagina,
    }),
  ]);

  return { itens, total, pagina, totalDePaginas: Math.max(1, Math.ceil(total / porPagina)) };
}

export async function buscarProduto(slug: string) {
  const produto = await prisma.produto.findUnique({ where: { slug }, select: camposDoProduto });
  if (!produto) throw new NaoEncontrado('Produto não encontrado. Ele pode ter saído do catálogo.');
  return produto;
}

export function listarCategorias() {
  return prisma.categoria.findMany({ select: { nome: true, slug: true }, orderBy: { id: 'asc' } });
}
