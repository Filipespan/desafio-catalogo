import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvisoService } from '../../core/aviso.service';
import { CarrinhoService } from '../../core/carrinho.service';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { Categoria, Pagina, Produto } from '../../core/modelos';
import { SessaoService } from '../../core/sessao.service';
import { CampoDeBusca } from '../../ui/campo-de-busca';
import { Estoque } from '../../ui/estoque';
import { Paginas } from '../../ui/paginas';
import { ReaisPipe } from '../../ui/reais.pipe';
import { Recado } from '../../ui/recado';

@Component({
  selector: 'app-catalogo',
  imports: [CampoDeBusca, Estoque, Paginas, ReaisPipe, Recado, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Catalogo {
  private readonly carrinho = inject(CarrinhoService);
  private readonly aviso = inject(AvisoService);
  protected readonly sessao = inject(SessaoService);

  // Vêm do endereço: /?busca=cafe&categoria=preparo&pagina=2
  readonly busca = input<string>();
  readonly categoria = input<string>();
  readonly pagina = input<string>();

  protected readonly categorias = httpResource<Categoria[]>(() => '/api/categorias', {
    defaultValue: [],
  });

  /** Quando um filtro muda, o Angular refaz a chamada e cancela a anterior. */
  protected readonly produtos = httpResource<Pagina<Produto>>(() => ({
    url: '/api/produtos',
    params: {
      busca: this.busca() ?? '',
      pagina: this.pagina() ?? 1,
      ...(this.categoria() ? { categoria: this.categoria()! } : {}),
    },
  }));

  protected readonly erro = computed(() => mensagemDeErro(this.produtos.error()));
  protected readonly vagas = Array.from({ length: 8 });

  protected adicionar(produto: Produto): void {
    this.aviso.mostrar(this.carrinho.adicionar(produto, 1) ?? `${produto.nome}: 1 adicionado.`);
  }
}
