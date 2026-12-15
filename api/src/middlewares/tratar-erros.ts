import type { NextFunction, Request, Response } from 'express';
import { ErroDaAplicacao } from '../lib/erros';

export function rotaNaoEncontrada(_req: Request, res: Response) {
  res.status(404).json({ mensagem: 'Rota não encontrada. Confira o endereço chamado.' });
}

/** Todo erro da API sai daqui, sempre no formato { mensagem, detalhes }. */
export function tratarErros(erro: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (erro instanceof ErroDaAplicacao) {
    res.status(erro.status).json({ mensagem: erro.message, detalhes: erro.detalhes });
    return;
  }

  // O próprio Express recusa corpo que não é um JSON válido ou que é grande demais.
  if (erro instanceof Error && 'status' in erro && (erro.status === 400 || erro.status === 413)) {
    res.status(erro.status).json({ mensagem: 'Não foi possível ler os dados enviados.' });
    return;
  }

  // Erro inesperado: o detalhe fica no log, e não na resposta.
  console.error(erro);
  res.status(500).json({ mensagem: 'Algo deu errado no servidor. Tente de novo em instantes.' });
}
