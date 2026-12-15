import { TestBed } from '@angular/core/testing';
import { CarrinhoService } from './carrinho.service';

describe('CarrinhoService', () => {
  const cafe = { id: 1, estoque: 3 };

  /** Cria o serviço do zero, como acontece ao recarregar a página. */
  function abrirPagina(): CarrinhoService {
    TestBed.resetTestingModule();
    return TestBed.inject(CarrinhoService);
  }

  beforeEach(() => localStorage.clear());

  it('soma a quantidade quando o produto já está no pedido', () => {
    const carrinho = abrirPagina();
    carrinho.adicionar(cafe, 1);
    carrinho.adicionar(cafe, 2);

    expect(carrinho.itens()).toEqual([{ produtoId: 1, quantidade: 3 }]);
    expect(carrinho.totalDeItens()).toBe(3);
  });

  it('não passa do estoque, contando o que já está no pedido', () => {
    const carrinho = abrirPagina();
    carrinho.adicionar(cafe, 2);

    expect(carrinho.adicionar(cafe, 2)).toContain('já tem 2');
    expect(carrinho.quantidadeDe(1)).toBe(2);
  });

  it.each([0, -1, 1.5])('recusa a quantidade %s', (quantidade) => {
    const carrinho = abrirPagina();

    expect(carrinho.adicionar(cafe, quantidade)).not.toBeNull();
    expect(carrinho.itens()).toEqual([]);
  });

  it('não perde o pedido nem a chave ao recarregar a página', () => {
    const antes = abrirPagina();
    antes.adicionar(cafe, 2);
    const depois = abrirPagina();

    expect(depois.itens()).toEqual([{ produtoId: 1, quantidade: 2 }]);
    expect(depois.chave()).toBe(antes.chave());
  });

  it('troca a chave quando o pedido muda', () => {
    const carrinho = abrirPagina();
    carrinho.adicionar(cafe, 1);
    const chave = carrinho.chave();
    carrinho.alterar(1, 2);

    expect(carrinho.chave()).not.toBe(chave);
  });

  it('começa vazio se o conteúdo guardado estiver estragado', () => {
    localStorage.setItem('catalogo.carrinho', '{"itens": "oi"');

    expect(abrirPagina().itens()).toEqual([]);
  });
});
