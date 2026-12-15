import { Router } from 'express';
import { z } from 'zod';
import { camposDePaginacao } from '../lib/paginacao';
import { validar } from '../lib/validar';
import { buscarProduto, listarCategorias, listarProdutos } from './produtos.servico';

const esquemaDeFiltros = z.object({
  ...camposDePaginacao,
  busca: z.string().trim().max(100).optional(),
  categoria: z.string().optional(),
  // Chega como "1,2,3": o carrinho usa para buscar o preço e o estoque atuais.
  ids: z
    .string()
    .regex(/^\d{1,9}(,\d{1,9})*$/, 'Use números separados por vírgula.')
    .transform((texto) => texto.split(',').map(Number))
    .optional(),
});

export const rotasDeProdutos = Router();

rotasDeProdutos.get('/categorias', async (_req, res) => {
  res.json(await listarCategorias());
});

rotasDeProdutos.get('/produtos', async (req, res) => {
  res.json(await listarProdutos(validar(esquemaDeFiltros, req.query)));
});

rotasDeProdutos.get('/produtos/:slug', async (req, res) => {
  res.json(await buscarProduto(req.params.slug));
});
