import { randomUUID } from 'node:crypto';
import { prisma } from '../src/lib/prisma';
import { criarSlug, normalizarParaBusca } from '../src/lib/texto';

export async function limparBanco() {
  await prisma.itemPedido.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.produto.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.vendedor.deleteMany();
}

export function criarProduto(
  nome: string,
  { precoCentavos = 1000, estoque = 10, categoria = 'Cafés' } = {},
) {
  return prisma.produto.create({
    data: {
      sku: criarSlug(nome),
      slug: criarSlug(nome),
      nome,
      nomeBusca: normalizarParaBusca(nome),
      descricao: `Descrição de ${nome}`,
      precoCentavos,
      estoque,
      imagem: '/imagens/teste.svg',
      categoria: {
        connectOrCreate: {
          where: { slug: criarSlug(categoria) },
          create: { nome: categoria, slug: criarSlug(categoria) },
        },
      },
    },
  });
}

export async function estoqueDe(id: number) {
  return (await prisma.produto.findUniqueOrThrow({ where: { id } })).estoque;
}

export function dadosDoPedido(itens: { produtoId: number; quantidade: number }[]) {
  return {
    chaveIdempotencia: randomUUID(),
    cliente: { nome: 'Maria Souza', telefone: '19999990000' },
    itens,
  };
}
