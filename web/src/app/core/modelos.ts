export interface Categoria {
  nome: string;
  slug: string;
}

export interface Produto {
  id: number;
  sku: string;
  slug: string;
  nome: string;
  descricao: string;
  precoCentavos: number;
  estoque: number;
  imagem: string;
  categoria: Categoria;
}

export interface Pagina<T> {
  itens: T[];
  total: number;
  pagina: number;
  totalDePaginas: number;
}

export interface ItemDoPedido {
  produtoId: number;
  nomeProduto: string;
  precoCentavos: number;
  quantidade: number;
  subtotalCentavos: number;
}

export interface Pedido {
  numero: number;
  codigo: string;
  totalCentavos: number;
  clienteNome: string;
  clienteTelefone: string;
  clienteEmail: string | null;
  criadoEm: string;
  vendedor: { nome: string } | null;
  itens: ItemDoPedido[];
}
