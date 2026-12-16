import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoriasService } from '../../core/categorias.service';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { Pagina, Produto } from '../../core/modelos';
import { CartaoDeProduto } from '../../ui/cartao-de-produto';
import { Paginas } from '../../ui/paginas';
import { Recado } from '../../ui/recado';

@Component({
  selector: 'app-catalogo',
  imports: [CartaoDeProduto, Paginas, Recado, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Catalogo {
  protected readonly categorias = inject(CategoriasService);

  // Vêm do endereço: /?busca=cafe&categoria=preparo&pagina=2
  readonly busca = input<string>();
  readonly categoria = input<string>();
  readonly pagina = input<string>();

  /** Quando um filtro muda, o Angular refaz a chamada e cancela a anterior. */
  protected readonly produtos = httpResource<Pagina<Produto>>(() => ({
    url: '/api/produtos',
    params: {
      busca: this.busca() ?? '',
      pagina: this.pagina() ?? 1,
      ...(this.categoria() ? { categoria: this.categoria()! } : {}),
    },
  }));

  /** Banner e vitrine só na entrada da loja. Com filtro, a pessoa quer ver os produtos. */
  protected readonly noInicio = computed(
    () => !this.busca() && !this.categoria() && Number(this.pagina() ?? 1) === 1,
  );
  protected readonly nomeDaCategoria = computed(
    () => this.categorias.lista().find(({ slug }) => slug === this.categoria())?.nome,
  );
  protected readonly erro = computed(() => mensagemDeErro(this.produtos.error()));

  protected readonly vagas = Array.from({ length: 8 });
  protected readonly fotoDaCategoria: Record<string, string> = {
    cafes: 'imagens/categoria-cafes.webp',
    preparo: 'imagens/produtos/chaleira-bico-fino.webp',
    'xicaras-e-copos': 'imagens/produtos/xicara-cappuccino.webp',
    acessorios: 'imagens/produtos/compactador.webp',
  };
}
