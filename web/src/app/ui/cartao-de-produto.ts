import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvisoService } from '../core/aviso.service';
import { CarrinhoService } from '../core/carrinho.service';
import { Produto } from '../core/modelos';
import { SessaoService } from '../core/sessao.service';
import { Estoque } from './estoque';
import { ReaisPipe } from './reais.pipe';

/** Um produto na prateleira. Usado no catálogo e em "Mais em…", na página do produto. */
@Component({
  selector: 'app-cartao-de-produto',
  imports: [Estoque, ReaisPipe, RouterLink],
  template: `
    @let item = produto();
    <div class="foto" [class.foto--esgotado]="item.estoque === 0">
      <img [src]="item.imagem" alt="" width="800" height="800" loading="lazy" />
    </div>
    <h3>
      <a [routerLink]="['/produtos', item.slug]">{{ item.nome }}</a>
    </h3>
    <p class="preco numero">{{ item.precoCentavos | reais }}</p>
    <p class="estoque">
      <app-estoque [quantidade]="item.estoque" />
      @if (sessao.ehVendedor()) {
        <span class="apagado">Código {{ item.sku }}</span>
      }
    </p>
    <button
      type="button"
      class="botao"
      [disabled]="item.estoque === 0"
      [attr.aria-label]="'Adicionar ' + item.nome"
      (click)="adicionar()"
    >
      Adicionar
    </button>
  `,
  styleUrl: './cartao-de-produto.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartaoDeProduto {
  private readonly carrinho = inject(CarrinhoService);
  private readonly aviso = inject(AvisoService);
  protected readonly sessao = inject(SessaoService);

  readonly produto = input.required<Produto>();

  protected adicionar(): void {
    const produto = this.produto();
    this.aviso.mostrar(this.carrinho.adicionar(produto, 1) ?? `${produto.nome}: 1 adicionado.`);
  }
}
