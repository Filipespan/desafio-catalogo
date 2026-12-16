# Decisões

## Tecnologias

| Escolha | Motivo |
|---|---|
| **Angular 21** | Já usei em outro projeto. Com um framework novo eu demoraria mais e explicaria pior. |
| **Express + TypeScript** | São só 7 rotas. Um framework maior, como o NestJS, traria mais camadas sem ganho aqui. |
| **PostgreSQL** | Pedido, itens e estoque precisam mudar juntos, e a transação garante isso. |
| **Prisma** | As tabelas ficam em um arquivo legível, com migrations versionadas e tipos no TypeScript. |
| **Zod** | Confere o que chega na API e devolve a mensagem em português. |
| **Docker Compose** | Um comando sobe tudo, sem instalar Node nem PostgreSQL. |

## Banco

`categorias` → `produtos` → `itens_pedido` ← `pedidos` ← `vendedores`

- **Dinheiro em centavos, número inteiro.** Com decimal, 0,1 + 0,2 não dá exatamente 0,3.
- **O item guarda o nome e o preço do dia.** Se o preço mudar depois, o pedido antigo continua igual.
- **O pedido tem número e código.** O número é curto, para falar por telefone. O código vai no link e é
  aleatório, para ninguém abrir o pedido dos outros trocando um número. Pode faltar um número na
  sequência: o PostgreSQL não devolve o de uma tentativa que falhou.
- **O estoque não fica negativo.** Uma regra do próprio banco também impede.

## Finalizar o pedido

A tela manda só o produto e a quantidade. O preço e o total são calculados no servidor, com os valores do
banco, em uma função separada das rotas (`api/src/pedidos/calcular-pedido.ts`).

Pedido, itens e baixa do estoque ficam em uma transação: ou grava tudo, ou nada.

- **Duas pessoas na última unidade:** a baixa só acontece se ainda houver estoque naquele instante
  (`UPDATE ... WHERE estoque >= quantidade`). Quem chega depois vê quanto sobrou.
- **Clique duplo:** cada pedido em montagem tem uma chave, única no banco. Se ela chegar duas vezes, a
  API devolve o pedido que já existe. O botão também trava, mas a garantia é do banco.

## Vendedor e cliente

| | Cliente | Vendedor |
|---|---|---|
| **Quem é** | compra para casa ou para a própria cafeteria | atende cafeterias por telefone ou no balcão |
| **Do que precisa** | comprar rápido, sem criar conta, e achar o pedido depois | responder na hora quanto tem e montar o pedido de outra pessoa |
| **O que foi feito** | compra sem login, link do pedido e "Meus pedidos" | estoque exato e código do produto na lista, pedido registrado no nome dele e consulta de todos os pedidos |

Quando o vendedor entra, a faixa do topo fica amarela e mostra o nome dele. O login é conferido pela API:
se fosse só um botão na tela, qualquer pessoa veria nome e telefone dos clientes.

O cliente vê só "Em estoque", ou "Últimas 4 unidades" quando falta pouco. A tela esconde o número, mas a
API ainda envia, porque o carrinho precisa dele para limitar a quantidade.

## O que ficou de fora

- **Aviso de mudança de preço.** Se o preço mudar entre a revisão e o clique final, vale o do banco, e a
  pessoa só vê na confirmação. Seria a minha próxima melhoria.
- **Conta para o cliente.** "Meus pedidos" fica guardado no navegador. Em outro aparelho, só pelo link.
- **Cancelar pedido e mudar a situação dele**, com a devolução do estoque.
- **Tela para cadastrar produtos.** Os produtos vêm do seed.
- **Limite de tentativas no login**, necessário antes de publicar de verdade.
- **Testes automáticos no navegador.** O fluxo foi conferido na tela em 360, 768 e 1280 px.
- **Pagamento e frete**, que não fazem parte do desafio.

## Tempo

Cerca de 1 hora de sessões com o assistente de IA, em 15/12/2026, para desenho, código, testes e
documentação. Na noite do mesmo dia, mais uma sessão só para o visual.

## Onde usei IA

Usei o Claude Code, e ele escreveu a maior parte do projeto: código, testes, visual das telas, rótulos
dos cafés e o rascunho destes documentos. As fotos não são de IA: vêm do Unsplash, com os créditos em
[FOTOS.md](FOTOS.md).

Eu escolhi o Angular e aprovei o desenho antes do código: a loja, os dois perfis, as tabelas e as regras
do pedido. A escolha do Express no lugar do NestJS foi sugestão da IA, que eu aceitei. Não gostei do
primeiro visual e pedi para refazer com cara de loja, com base em lojas reais de café.

O que foi feito para conferir o resultado: testes automáticos das regras, o fluxo completo em três
larguras de tela e a simulação de falta de estoque, clique duplo e API fora do ar.
