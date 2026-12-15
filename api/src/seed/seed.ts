import bcrypt from 'bcryptjs';
import { ambiente } from '../ambiente';
import { prisma } from '../lib/prisma';
import { criarSlug, normalizarParaBusca } from '../lib/texto';
import { categoriasIniciais } from './dados';

/**
 * Carga inicial. Só roda com o banco vazio: assim, reiniciar a aplicação não
 * duplica produtos nem devolve o estoque que já foi vendido.
 */
async function semear() {
  if ((await prisma.produto.count()) > 0) {
    console.log('Seed: o banco já tem produtos, nada a fazer.');
    return;
  }

  const senhaHash = await bcrypt.hash(ambiente.SENHA_VENDEDOR_TESTE, 10);

  // Tudo em uma transação: se parar no meio, a próxima execução começa do zero.
  await prisma.$transaction(async (tx) => {
    for (const { nome, produtos } of categoriasIniciais) {
      await tx.categoria.create({
        data: {
          nome,
          slug: criarSlug(nome),
          produtos: {
            create: produtos.map((produto) => ({
              ...produto,
              slug: criarSlug(produto.nome),
              nomeBusca: normalizarParaBusca(produto.nome),
              imagem: `/imagens/produtos/${produto.imagem}`,
            })),
          },
        },
      });
    }

    await tx.vendedor.create({
      data: { nome: 'Ana Vendedora', email: 'vendedor@catalogo.test', senhaHash },
    });
  });

  console.log('Seed: categorias, produtos e vendedor de teste criados.');
}

semear()
  .catch((erro) => {
    console.error('Seed falhou:', erro);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
