import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ambiente } from '../ambiente';
import { NaoAutorizado } from '../lib/erros';
import { prisma } from '../lib/prisma';

export async function entrar(email: string, senha: string) {
  const vendedor = await prisma.vendedor.findUnique({ where: { email: email.toLowerCase() } });

  // A mesma mensagem nos dois casos, para não revelar quais e-mails têm conta.
  if (!vendedor || !(await bcrypt.compare(senha, vendedor.senhaHash))) {
    throw new NaoAutorizado('E-mail ou senha incorretos.');
  }

  const token = jwt.sign({}, ambiente.JWT_SEGREDO, { subject: String(vendedor.id), expiresIn: '8h' });
  return { token, nome: vendedor.nome };
}

/** Devolve o id do vendedor que está no token. */
export function lerToken(token: string): number {
  try {
    const conteudo = jwt.verify(token, ambiente.JWT_SEGREDO, { algorithms: ['HS256'] });
    return Number(conteudo.sub);
  } catch {
    throw new NaoAutorizado('Seu login venceu. Entre de novo.');
  }
}
