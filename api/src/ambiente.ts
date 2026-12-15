import 'dotenv/config';
import { z } from 'zod';

const esquema = z.object({
  DATABASE_URL: z.string().min(1),
  PORTA: z.coerce.number().int().positive().default(3333),
  JWT_SEGREDO: z.string().min(1),
  SENHA_VENDEDOR_TESTE: z.string().min(1).default('cafe1234'),
});

const resultado = esquema.safeParse(process.env);

if (!resultado.success) {
  const campos = resultado.error.issues.map((problema) => problema.path.join('.')).join(', ');
  throw new Error(`Variáveis de ambiente faltando ou inválidas: ${campos}. Veja api/.env.example.`);
}

export const ambiente = resultado.data;
