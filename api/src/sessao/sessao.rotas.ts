import { Router } from 'express';
import { z } from 'zod';
import { validar } from '../lib/validar';
import { entrar } from './sessao.servico';

const esquemaDeLogin = z.object({
  email: z.string('Informe o e-mail.').trim().min(1, 'Informe o e-mail.'),
  senha: z.string('Informe a senha.').min(1, 'Informe a senha.'),
});

export const rotasDeSessao = Router();

rotasDeSessao.post('/', async (req, res) => {
  const { email, senha } = validar(esquemaDeLogin, req.body);
  res.json(await entrar(email, senha));
});
