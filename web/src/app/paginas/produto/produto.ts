import { HttpErrorResponse, httpResource } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { AvisoService } from '../../core/aviso.service';
import { CarrinhoService } from '../../core/carrinho.service';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { Pagina, Produto } from '../../core/modelos';
import { SessaoService } from '../../core/sessao.service';
import { CartaoDeProduto } from '../../ui/cartao-de-produto';
import { Estoque } from '../../ui/estoque';
import { Quantidade } from '../../ui/quantidade';
import { ReaisPipe } from '../../ui/reais.pipe';
import { Recado } from '../../ui/recado';

@Component({
  selector: 'app-produto',
  imports: [CartaoDeProduto, Estoque, Quantidade, ReaisPipe, Recado, RouterLink],
  templateUrl: './produto.html',
  styleUrl: './produto.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaDoProduto {
  private readonly carrinho = inject(CarrinhoService);
  private readonly aviso = inject(AvisoService);
  protected readonly sessao = inject(SessaoService);

  /** Vem do endereço: /produtos/:slug */
  readonly slug = input.required<string>();

  protected readonly produto = httpResource<Produto>(
    () => `/api/produtos/${encodeURIComponent(this.slug())}`,
  );
  protected readonly erro = computed(() => mensagemDeErro(this.produto.error()));
  protected readonly naoExiste = computed(
    () => (this.produto.error() as HttpErrorResponse | undefined)?.status === 404,
  );

  /** Até 4 produtos da mesma categoria. Se esta chamada falhar, a página segue sem eles. */
  private readonly daCategoria = httpResource<Pagina<Produto>>(() =>
    this.produto.hasValue()
      ? {
          url: '/api/produtos',
          params: { categoria: this.produto.value().categoria.slug, porPagina: 5 },
        }
      : undefined,
  );
  protected readonly parecidos = computed(() =>
    this.daCategoria.hasValue()
      ? this.daCategoria
          .value()
          .itens.filter(({ slug }) => slug !== this.slug())
          .slice(0, 4)
      : [],
  );

  protected readonly noPedido = computed(() =>
    this.produto.hasValue() ? this.carrinho.quantidadeDe(this.produto.value().id) : 0,
  );
  protected readonly restante = computed(() =>
    this.produto.hasValue() ? Math.max(0, this.produto.value().estoque - this.noPedido()) : 0,
  );
  /** Volta para 1 ao trocar de produto e depois de adicionar. */
  protected readonly quantidade = linkedSignal({
    source: () => [this.slug(), this.noPedido()],
    computation: () => 1,
  });

  constructor() {
    const titulo = inject(Title);
    effect(() => {
      if (this.produto.hasValue()) titulo.setTitle(`${this.produto.value().nome} | Pé de Serra`);
    });
  }

  protected adicionar(produto: Produto): void {
    const quantidade = this.quantidade();
    const motivo = this.carrinho.adicionar(produto, quantidade);
    this.aviso.mostrar(
      motivo ?? `${produto.nome}: ${quantidade} adicionado${quantidade > 1 ? 's' : ''}.`,
    );
  }
}
