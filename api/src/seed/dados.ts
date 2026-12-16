export type ProdutoInicial = {
  sku: string;
  nome: string;
  descricao: string;
  precoCentavos: number;
  estoque: number;
  imagem: string;
};

export const categoriasIniciais: { nome: string; produtos: ProdutoInicial[] }[] = [
  {
    nome: 'Cafés',
    produtos: [
      { sku: 'CAF-001', nome: 'Café Serra Azul 250 g', descricao: 'Grãos de torra média, com notas de chocolate ao leite e castanha. Doce, encorpado e fácil de agradar no dia a dia.', precoCentavos: 3490, estoque: 80, imagem: 'cafe-serra-azul.webp' },
      { sku: 'CAF-002', nome: 'Café Serra Azul 1 kg', descricao: 'O mesmo Serra Azul em pacote grande, para cafeterias e para quem toma muito café. Torra média em grãos.', precoCentavos: 11990, estoque: 45, imagem: 'cafe-serra-azul-1kg.webp' },
      { sku: 'CAF-003', nome: 'Café Manhã de Minas 250 g', descricao: 'Torra clara, com notas de laranja e mel. Acidez viva, muito bom em métodos filtrados.', precoCentavos: 3990, estoque: 36, imagem: 'cafe-manha-de-minas.webp' },
      { sku: 'CAF-004', nome: 'Café Noite Cheia 250 g', descricao: 'Torra escura, com notas de cacau e caramelo queimado. Corpo alto, pensado para espresso e para tomar com leite.', precoCentavos: 3290, estoque: 62, imagem: 'cafe-noite-cheia.webp' },
      { sku: 'CAF-005', nome: 'Café Frutado do Cerrado 250 g', descricao: 'Lote pequeno de fermentação natural, com notas de morango e vinho tinto. Para quem gosta de sabores diferentes.', precoCentavos: 5890, estoque: 4, imagem: 'cafe-frutado-do-cerrado.webp' },
      { sku: 'CAF-006', nome: 'Café Descafeinado 250 g', descricao: 'Descafeinado por processo com água, sem perder o sabor de chocolate. Dá para tomar à noite.', precoCentavos: 4290, estoque: 25, imagem: 'cafe-descafeinado.webp' },
      { sku: 'CAF-007', nome: 'Café Espresso da Casa 1 kg', descricao: 'Mistura da casa para máquinas de espresso: creme denso e sabor estável. A mais pedida pelas cafeterias.', precoCentavos: 10890, estoque: 120, imagem: 'cafe-espresso-da-casa.webp' },
      { sku: 'CAF-008', nome: 'Café Coado na Hora, 10 sachês', descricao: 'Sachês individuais com filtro: abra sobre a xícara, despeje água quente e pronto. Bom para viagem e escritório.', precoCentavos: 2990, estoque: 0, imagem: 'cafe-saches.webp' },
    ],
  },
  {
    nome: 'Preparo',
    produtos: [
      { sku: 'PRE-001', nome: 'Coador de Cerâmica nº 2', descricao: 'Coador cônico de cerâmica, que segura bem o calor. Faz de 1 a 4 xícaras com filtro de papel nº 2.', precoCentavos: 8990, estoque: 22, imagem: 'coador-ceramica.webp' },
      { sku: 'PRE-002', nome: 'Prensa Francesa 600 ml', descricao: 'Vidro resistente ao calor e filtro de aço inox. Café encorpado em quatro minutos, sem filtro de papel.', precoCentavos: 12990, estoque: 18, imagem: 'prensa-francesa.webp' },
      { sku: 'PRE-003', nome: 'Cafeteira Italiana 6 xícaras', descricao: 'Alumínio polido e cabo que não esquenta. Café forte direto no fogão.', precoCentavos: 14990, estoque: 15, imagem: 'cafeteira-italiana.webp' },
      { sku: 'PRE-004', nome: 'Chaleira Bico Fino 1 L', descricao: 'Bico fino para controlar o fluxo da água no café coado. Aço inox, serve em fogão a gás e elétrico.', precoCentavos: 21990, estoque: 9, imagem: 'chaleira-bico-fino.webp' },
      { sku: 'PRE-005', nome: 'Jarra de Vidro 600 ml', descricao: 'Recebe o café coado e vai direto para a mesa. Vidro resistente ao calor, com marcação de volume.', precoCentavos: 7490, estoque: 27, imagem: 'jarra-vidro.webp' },
      { sku: 'PRE-006', nome: 'Máquina de Espresso Compacta', descricao: 'Bomba de 15 bar, vaporizador de leite e reservatório de 1,2 litro. Para casa ou para uma cafeteria pequena.', precoCentavos: 189900, estoque: 3, imagem: 'maquina-espresso.webp' },
      { sku: 'PRE-007', nome: 'Garrafa para Café Gelado 1 L', descricao: 'Filtro interno de malha fina: coloque café e água fria, deixe 12 horas na geladeira e sirva.', precoCentavos: 9990, estoque: 14, imagem: 'garrafa-cafe-gelado.webp' },
    ],
  },
  {
    nome: 'Xícaras e Copos',
    produtos: [
      { sku: 'XIC-001', nome: 'Xícara de Espresso 70 ml', descricao: 'Porcelana grossa, que mantém o espresso quente. Acompanha pires.', precoCentavos: 3490, estoque: 64, imagem: 'xicara-espresso.webp' },
      { sku: 'XIC-002', nome: 'Xícara de Cappuccino 180 ml', descricao: 'Boca larga, boa para desenhar com o leite. Porcelana, acompanha pires.', precoCentavos: 4490, estoque: 48, imagem: 'xicara-cappuccino.webp' },
      { sku: 'XIC-003', nome: 'Caneca Esmaltada 350 ml', descricao: 'Aço esmaltado, leve e difícil de quebrar. Combina com mesa de casa e com acampamento.', precoCentavos: 3990, estoque: 33, imagem: 'caneca-esmaltada.webp' },
      { sku: 'XIC-004', nome: 'Copo Térmico 400 ml', descricao: 'Parede dupla de aço inox e tampa com trava. Mantém quente por até 6 horas.', precoCentavos: 11990, estoque: 21, imagem: 'copo-termico.webp' },
      { sku: 'XIC-005', nome: 'Copo de Vidro Duplo 250 ml', descricao: 'Parede dupla de vidro: a bebida fica quente e a mão não queima.', precoCentavos: 5990, estoque: 5, imagem: 'copo-vidro-duplo.webp' },
      { sku: 'XIC-006', nome: 'Kit 6 Xícaras para Cafeteria', descricao: 'Seis xícaras de 120 ml com pires, empilháveis. Porcelana reforçada para uso comercial.', precoCentavos: 16990, estoque: 30, imagem: 'kit-xicaras.webp' },
    ],
  },
  {
    nome: 'Acessórios',
    produtos: [
      { sku: 'ACE-001', nome: 'Moedor Manual de Mós Cônicas', descricao: 'Ajuste de moagem em 24 posições, do espresso à prensa francesa. Mós de aço e corpo de alumínio.', precoCentavos: 24990, estoque: 11, imagem: 'moedor-manual.webp' },
      { sku: 'ACE-002', nome: 'Balança com Cronômetro', descricao: 'Precisão de 0,1 g e cronômetro no mesmo visor. Para repetir a receita que deu certo.', precoCentavos: 18990, estoque: 13, imagem: 'balanca.webp' },
      { sku: 'ACE-003', nome: 'Filtro de Papel nº 2, 100 unidades', descricao: 'Papel sem cloro, para coadores cônicos nº 2. Não deixa gosto na bebida.', precoCentavos: 1890, estoque: 150, imagem: 'filtro-papel.webp' },
      { sku: 'ACE-004', nome: 'Pote Hermético 500 g', descricao: 'Tampa com vedação de silicone, para guardar os grãos longe de ar e luz.', precoCentavos: 6990, estoque: 26, imagem: 'pote-hermetico.webp' },
      { sku: 'ACE-005', nome: 'Leiteira de Inox 350 ml', descricao: 'Bico preciso para vaporizar o leite e desenhar no cappuccino.', precoCentavos: 7990, estoque: 19, imagem: 'leiteira-inox.webp' },
      { sku: 'ACE-006', nome: 'Compactador de Espresso 58 mm', descricao: 'Base plana de inox e cabo de madeira. Para porta-filtros de 58 mm.', precoCentavos: 9490, estoque: 8, imagem: 'compactador.webp' },
      { sku: 'ACE-007', nome: 'Colher Medidora com Clipe', descricao: 'Mede 10 g de café e o cabo fecha o pacote. Aço inox.', precoCentavos: 2490, estoque: 1, imagem: 'colher-medidora.webp' },
    ],
  },
];
