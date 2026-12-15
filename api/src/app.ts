import express from 'express';
import { rotaNaoEncontrada, tratarErros } from './middlewares/tratar-erros';
import { rotasDePedidos } from './pedidos/pedidos.rotas';
import { rotasDeProdutos } from './produtos/produtos.rotas';
import { rotasDeSessao } from './sessao/sessao.rotas';

export function criarApp() {
  const app = express();

  app.use(express.json());

  app.get('/api/saude', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api', rotasDeProdutos);
  app.use('/api/pedidos', rotasDePedidos);
  app.use('/api/sessao', rotasDeSessao);

  // Ficam por último: só chega aqui o que nenhuma rota respondeu, ou o que deu erro.
  app.use(rotaNaoEncontrada);
  app.use(tratarErros);

  return app;
}
