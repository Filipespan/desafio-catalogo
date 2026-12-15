import type { z } from 'zod';
import { DadosInvalidos } from './erros';

/** Confere os dados que chegaram na requisição e devolve já com o tipo certo. */
export function validar<T extends z.ZodType>(esquema: T, dados: unknown): z.output<T> {
  const resultado = esquema.safeParse(dados);
  if (resultado.success) return resultado.data;

  throw new DadosInvalidos(
    'Dados inválidos. Confira os campos e tente de novo.',
    resultado.error.issues.map((problema) => ({
      campo: problema.path.join('.'),
      mensagem: problema.message,
    })),
  );
}
