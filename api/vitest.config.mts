import 'dotenv/config';
import { defineConfig } from 'vitest/config';

const urlDeTeste = process.env.DATABASE_URL_TESTE;

if (!urlDeTeste) {
  throw new Error('DATABASE_URL_TESTE não configurada. Copie api/.env.example para api/.env.');
}

export default defineConfig({
  test: {
    include: ['testes/**/*.teste.ts'],
    globalSetup: ['./testes/preparar-banco.ts'],
    // Os testes usam o mesmo banco, então um arquivo roda de cada vez.
    fileParallelism: false,
    env: { DATABASE_URL: urlDeTeste, JWT_SEGREDO: 'segredo-dos-testes' },
  },
});
