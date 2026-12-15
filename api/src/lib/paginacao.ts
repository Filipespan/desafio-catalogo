import { z } from 'zod';

export type Paginacao = { pagina: number; porPagina: number };

export const camposDePaginacao = {
  pagina: z.coerce.number().int().min(1).max(100_000).default(1),
  porPagina: z.coerce.number().int().min(1).max(50).default(12),
};
