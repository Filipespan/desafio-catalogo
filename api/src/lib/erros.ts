/** Erro previsto: a mensagem vai para a pessoa, em português, com o código HTTP certo. */
export class ErroDaAplicacao extends Error {
  constructor(
    public readonly status: number,
    mensagem: string,
    public readonly detalhes?: unknown,
  ) {
    super(mensagem);
  }
}

export class DadosInvalidos extends ErroDaAplicacao {
  constructor(mensagem: string, detalhes?: unknown) {
    super(400, mensagem, detalhes);
  }
}

export class NaoAutorizado extends ErroDaAplicacao {
  constructor(mensagem: string) {
    super(401, mensagem);
  }
}

export class NaoEncontrado extends ErroDaAplicacao {
  constructor(mensagem: string) {
    super(404, mensagem);
  }
}

export class EstoqueInsuficiente extends ErroDaAplicacao {
  constructor(produto: { id: number; nome: string }, pedido: number, disponivel: number) {
    const mensagem =
      disponivel === 0
        ? `${produto.nome} acabou de esgotar. Remova o item para continuar.`
        : `Estoque insuficiente de ${produto.nome}: você pediu ${pedido} e temos ${disponivel}.`;
    super(409, mensagem, { produtoId: produto.id, disponivel });
  }
}
