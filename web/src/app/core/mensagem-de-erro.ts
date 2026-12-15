import { HttpErrorResponse } from '@angular/common/http';

/** A API já manda a mensagem em português. Sem resposta dela, o problema é de comunicação. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof HttpErrorResponse) {
    const corpo = erro.error as { mensagem?: string; detalhes?: unknown } | null;
    if (corpo?.mensagem) return corpo.mensagem;
  }
  return 'Não conseguimos falar com o servidor. Confira sua internet e tente de novo.';
}
