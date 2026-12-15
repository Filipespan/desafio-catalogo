import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AvisoService } from './core/aviso.service';
import { CarrinhoService } from './core/carrinho.service';
import { SessaoService } from './core/sessao.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly router = inject(Router);
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly sessao = inject(SessaoService);
  protected readonly aviso = inject(AvisoService);

  protected sair(): void {
    this.sessao.sair();
    void this.router.navigateByUrl('/');
  }
}
