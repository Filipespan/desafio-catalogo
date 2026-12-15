import { Router } from 'express';
import { z } from 'zod';
import { camposDePaginacao } from '../lib/paginacao';
import { validar } from '../lib/validar';
import { exigirVendedor, identificarVendedor } from '../middlewares/vendedor';
import { buscarPedido, finalizarPedido, listarPedidos } from './pedidos.servico';

// Não existe campo de preço aqui: se a tela mandar um, ele é descartado.
const esquemaDoPedido = z.object({
  chaveIdempotencia: z.uuid('Chave do pedido inválida. Recarregue a página.'),
  cliente: z.object({
    nome: z.string('Informe o nome.').trim().min(3, 'Informe o nome completo.').max(120),
    telefone: z
      .string('Informe o telefone.')
      .transform((texto) => texto.replace(/\D/g, ''))
      .refine((digitos) => /^\d{10,11}$/.test(digitos), 'Informe o telefone com DDD.'),
    email: z.email('Informe um e-mail válido.').max(160).optional(),
  }),
  itens: z
    .array(
      z.object({
        produtoId: z.int('Produto inválido.').positive('Produto inválido.').max(2_147_483_647),
        quantidade: z
          .int('A quantidade precisa ser um número inteiro.')
          .positive('A quantidade precisa ser maior que zero.')
          .max(10_000, 'Quantidade muito alta.'),
      }),
    )
    .min(1, 'Adicione pelo menos um produto ao pedido.')
    .max(50, 'O pedido aceita até 50 produtos diferentes.'),
});

const esquemaDaLista = z.object({
  ...camposDePaginacao,
  busca: z.string().trim().max(100).optional(),
});

export const rotasDePedidos = Router();

rotasDePedidos.use(identificarVendedor);

rotasDePedidos.post('/', async (req, res) => {
  const dados = validar(esquemaDoPedido, req.body);
  const { pedido, novo } = await finalizarPedido({ ...dados, vendedorId: res.locals.vendedorId });
  res.status(novo ? 201 : 200).json(pedido);
});

rotasDePedidos.get('/', exigirVendedor, async (req, res) => {
  res.json(await listarPedidos(validar(esquemaDaLista, req.query)));
});

rotasDePedidos.get('/:codigo', async (req, res) => {
  res.json(await buscarPedido(req.params.codigo));
});
