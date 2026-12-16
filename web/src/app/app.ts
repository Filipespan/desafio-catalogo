import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AvisoService } from './core/aviso.service';
import { CarrinhoService } from './core/carrinho.service';
import { CategoriasService } from './core/categorias.service';
import { SessaoService } from './core/sessao.service';
import { CampoDeBusca } from './ui/campo-de-busca';

@Component({
  selector: 'app-root',
  imports: [CampoDeBusca, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly categorias = inject(CategoriasService);
  protected readonly sessao = inject(SessaoService);
  protected readonly aviso = inject(AvisoService);

  private readonly endereco = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map((evento) => evento.urlAfterRedirects),
    ),
    { initialValue: '' },
  );

  /** Os filtros do catálogo, para o menu e a busca do topo. Fora do catálogo, nenhum. */
  protected readonly filtros = computed(() => {
    const noCatalogo = /^\/(\?|$)/.test(this.endereco());
    const params = this.router.parseUrl(noCatalogo ? this.endereco() : '/').queryParamMap;
    return { noCatalogo, busca: params.get('busca'), categoria: params.get('categoria') };
  });

  protected sair(): void {
    this.sessao.sair();
    void this.router.navigateByUrl('/');
  }
}
