import type { NextFunction, Request, Response } from 'express';
import { NaoAutorizado } from '../lib/erros';
import { lerToken } from '../sessao/sessao.servico';

/**
 * Se a requisição traz um login, confere e guarda quem é o vendedor.
 * Login vencido dá erro, para o pedido dele não ser gravado como compra de cliente.
 */
export function identificarVendedor(req: Request, res: Response, next: NextFunction) {
  const cabecalho = req.headers.authorization;
  if (cabecalho) res.locals.vendedorId = lerToken(cabecalho.replace(/^Bearer /, ''));
  next();
}

/** Para rotas que só o vendedor pode usar. */
export function exigirVendedor(_req: Request, res: Response, next: NextFunction) {
  if (!res.locals.vendedorId) throw new NaoAutorizado('Entre como vendedor para ver esta página.');
  next();
}
