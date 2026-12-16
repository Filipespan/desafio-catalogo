# Catálogo Digital de Produtos

Protótipo do desafio técnico da TTAX. Uma loja fictícia de café, a Pé de Serra: a pessoa encontra
produtos, monta um pedido, revisa e finaliza. O vendedor entra com a conta dele, monta pedidos para os
clientes e consulta todos.

- **Tela:** Angular 21
- **API:** Node 24, Express 5, TypeScript e Prisma
- **Banco:** PostgreSQL 16

As escolhas estão explicadas em [DECISOES.md](DECISOES.md).

![Página inicial da loja no computador](imagens-readme/inicio.webp)

![No celular: página inicial, produto, pedido e confirmação](imagens-readme/celular.webp)

## Rodar

Precisa só do [Docker](https://www.docker.com/products/docker-desktop/) aberto. Na pasta do projeto:

```
docker compose up --build
```

Na primeira vez leva alguns minutos, porque baixa as imagens e as dependências. Quando aparecer que o
serviço `web` iniciou, abra **http://localhost:4300**.

As tabelas e os 28 produtos são criados sozinhos na primeira vez. Para parar, `Ctrl + C`. Os pedidos
continuam guardados quando você subir de novo. Para apagar tudo e recomeçar:

```
docker compose down -v
```

### Entrar como vendedor

Clique em **Sou vendedor**, no topo. Esta conta é fictícia e só existe para testar:

| E-mail | Senha |
|---|---|
| `vendedor@catalogo.test` | `cafe1234` |

## Testes

Também só com o Docker:

```
docker compose run --rm --build testes
```

São 27 testes da API: total do pedido, recusa por falta de estoque, gravação do pedido, clique duplo,
duas pessoas na última unidade, rotas e login. Usam um banco separado (`catalogo_teste`), então não
mexem nos seus pedidos.

Os 10 testes da tela (carrinho e formato do preço):

```
docker compose run --rm --build testes-web
```

## Configuração

Nada é obrigatório: tudo tem um valor padrão para testar. Para mudar, crie um arquivo `.env` na pasta do
projeto com o que quiser trocar.

| Variável | Padrão | Para que serve |
|---|---|---|
| `PORTA_WEB` | `4300` | porta da tela |
| `PORTA_BANCO` | `5433` | porta do banco no seu computador |
| `SENHA_BANCO` | `catalogo` | senha do banco local |
| `JWT_SEGREDO` | valor de desenvolvimento | assina o login do vendedor |
| `SENHA_VENDEDOR_TESTE` | `cafe1234` | senha da conta de teste, usada quando o banco é criado |

Se aparecer que uma porta já está em uso, troque `PORTA_WEB` ou `PORTA_BANCO`. `SENHA_BANCO` e
`SENHA_VENDEDOR_TESTE` só valem para um banco novo: depois de trocar, rode `docker compose down -v`.

## Rodar sem o Docker na API e na tela

Para programar com recarga automática. Precisa do Node 24, e o banco continua no Docker. Se o projeto
estiver rodando pelo modo acima, pare antes.

**1. Banco**, na pasta do projeto:

```
docker compose up -d banco
```

**2. API**, em outro terminal. O endereço do banco fica em `api/.env`:

```
cd api
cp .env.example .env
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

**3. Tela**, em mais um terminal:

```
cd web
npm ci
npm start
```

Abra **http://localhost:4200**. A tela procura a API em `http://localhost:3333`; para usar outro endereço,
defina a variável `API_URL` antes do `npm start`.

Os testes rodam com `npm test`, dentro de `api` ou de `web`.

## API

| Rota | O que faz |
|---|---|
| `GET /api/categorias` | lista as categorias |
| `GET /api/produtos?busca=&categoria=&pagina=` | lista os produtos, 12 por página |
| `GET /api/produtos/:slug` | um produto |
| `POST /api/pedidos` | finaliza o pedido |
| `GET /api/pedidos/:codigo` | um pedido, pelo código do link |
| `GET /api/pedidos?busca=&pagina=` | todos os pedidos, só para o vendedor |
| `POST /api/sessao` | login do vendedor |

Os erros vêm sempre com `mensagem` em português: 400 para dados inválidos, 401 sem login, 404 quando não
existe e 409 quando falta estoque.

## Pastas

```
api/prisma    tabelas e migrations
api/src       pedidos, produtos, sessao (login) e seed
api/testes    testes da API
web/src/app   core (carrinho, sessão), ui (peças reutilizadas) e paginas
```

As fotos são do Unsplash. Os créditos estão em [FOTOS.md](FOTOS.md).
