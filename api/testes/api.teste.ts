import bcrypt from 'bcryptjs';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { criarApp } from '../src/app';
import { prisma } from '../src/lib/prisma';
import { criarProduto, dadosDoPedido, limparBanco } from './auxiliares';

const api = request(criarApp());

async function loginDeVendedor() {
  await prisma.vendedor.create({
    data: { nome: 'Ana', email: 'ana@catalogo.test', senhaHash: await bcrypt.hash('segredo', 4) },
  });
  const { body } = await api.post('/api/sessao').send({ email: 'ana@catalogo.test', senha: 'segredo' });
  return `Bearer ${body.token}`;
}

beforeEach(limparBanco);
afterAll(() => prisma.$disconnect());

describe('produtos', () => {
  it('pagina a lista', async () => {
    for (const letra of ['A', 'B', 'C']) await criarProduto(`Produto ${letra}`);

    const { body } = await api.get('/api/produtos?porPagina=2&pagina=2');

    expect(body).toMatchObject({ total: 3, pagina: 2, totalDePaginas: 2 });
    expect(body.itens.map((item: { nome: string }) => item.nome)).toEqual(['Produto C']);
  });

  it('busca sem ligar para acento e maiúscula e filtra por categoria', async () => {
    await criarProduto('Café Torrado');
    await criarProduto('Colher de Café', { categoria: 'Acessórios' });
    await criarProduto('Xícara', { categoria: 'Acessórios' });

    const busca = await api.get('/api/produtos?busca=CAFE');
    const buscaComCategoria = await api.get('/api/produtos?busca=cafe&categoria=acessorios');

    expect(busca.body.total).toBe(2);
    expect(buscaComCategoria.body.itens[0].nome).toBe('Colher de Café');
    expect(buscaComCategoria.body.total).toBe(1);
  });

  it('responde 404 em português quando o produto não existe', async () => {
    const resposta = await api.get('/api/produtos/nao-existe');

    expect(resposta.status).toBe(404);
    expect(resposta.body.mensagem).toContain('Produto não encontrado');
  });
});

describe('pedidos', () => {
  it('ignora o preço e o total enviados pela tela', async () => {
    const cafe = await criarProduto('Café', { precoCentavos: 3490 });
    const dados = dadosDoPedido([{ produtoId: cafe.id, quantidade: 2 }]);

    const resposta = await api.post('/api/pedidos').send({
      ...dados,
      totalCentavos: 1,
      itens: [{ ...dados.itens[0], precoCentavos: 1 }],
    });

    expect(resposta.status).toBe(201);
    expect(resposta.body.totalCentavos).toBe(6980);
  });

  it('responde 409 e diz quanto tem quando falta estoque', async () => {
    const cafe = await criarProduto('Café', { estoque: 1 });

    const resposta = await api
      .post('/api/pedidos')
      .send(dadosDoPedido([{ produtoId: cafe.id, quantidade: 2 }]));

    expect(resposta.status).toBe(409);
    expect(resposta.body.detalhes).toEqual({ produtoId: cafe.id, disponivel: 1 });
  });

  it.each([0, -1, 1.5])('responde 400 para a quantidade %s', async (quantidade) => {
    const cafe = await criarProduto('Café');

    const resposta = await api
      .post('/api/pedidos')
      .send(dadosDoPedido([{ produtoId: cafe.id, quantidade }]));

    expect(resposta.status).toBe(400);
    expect(resposta.body.detalhes[0].campo).toBe('itens.0.quantidade');
  });

  it('responde 400 quando falta o telefone ou o corpo não é JSON', async () => {
    const cafe = await criarProduto('Café');
    const dados = dadosDoPedido([{ produtoId: cafe.id, quantidade: 1 }]);

    const semTelefone = await api.post('/api/pedidos').send({ ...dados, cliente: { nome: 'Maria' } });
    const corpoQuebrado = await api
      .post('/api/pedidos')
      .set('Content-Type', 'application/json')
      .send('{quebrado');

    expect(semTelefone.status).toBe(400);
    expect(semTelefone.body.detalhes).toEqual([
      { campo: 'cliente.telefone', mensagem: 'Informe o telefone.' },
    ]);
    expect(corpoQuebrado.status).toBe(400);
  });

  it('o cliente consulta o próprio pedido pelo código do link', async () => {
    const cafe = await criarProduto('Café');
    const criado = await api
      .post('/api/pedidos')
      .send(dadosDoPedido([{ produtoId: cafe.id, quantidade: 1 }]));

    const consulta = await api.get(`/api/pedidos/${criado.body.codigo}`);

    expect(consulta.body.numero).toBe(criado.body.numero);
    expect(consulta.body.vendedor).toBeNull();
  });

  it('só o vendedor lista todos os pedidos', async () => {
    const cafe = await criarProduto('Café');
    await api.post('/api/pedidos').send(dadosDoPedido([{ produtoId: cafe.id, quantidade: 1 }]));

    const semLogin = await api.get('/api/pedidos');
    const comLogin = await api
      .get('/api/pedidos?busca=maria')
      .set('Authorization', await loginDeVendedor());

    expect(semLogin.status).toBe(401);
    expect(comLogin.body.total).toBe(1);
  });

  it('o pedido feito pelo vendedor leva o nome dele', async () => {
    const cafe = await criarProduto('Café');

    const resposta = await api
      .post('/api/pedidos')
      .set('Authorization', await loginDeVendedor())
      .send(dadosDoPedido([{ produtoId: cafe.id, quantidade: 1 }]));

    expect(resposta.body.vendedor).toEqual({ nome: 'Ana' });
  });
});

describe('login do vendedor', () => {
  it('recusa senha errada e token falso', async () => {
    await loginDeVendedor();

    const senhaErrada = await api.post('/api/sessao').send({ email: 'ana@catalogo.test', senha: 'x' });
    const tokenFalso = await api.get('/api/pedidos').set('Authorization', 'Bearer falso');

    expect(senhaErrada.status).toBe(401);
    expect(tokenFalso.status).toBe(401);
  });
});
