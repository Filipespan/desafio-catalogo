import { execSync } from 'node:child_process';

/** Aplica as mesmas migrations da aplicação no banco de teste. */
export default function prepararBanco(): void {
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL_TESTE },
    stdio: 'pipe',
  });
}
