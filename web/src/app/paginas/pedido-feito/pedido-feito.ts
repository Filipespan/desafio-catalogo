import { DatePipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { Pedido } from '../../core/modelos';
import { SessaoService } from '../../core/sessao.service';
import { ReaisPipe } from '../../ui/reais.pipe';
import { Recado } from '../../ui/recado';
import { TelefonePipe } from '../../ui/telefone.pipe';

/** Serve de confirmação logo depois da compra e de consulta para quem tem o link. */
@Component({
  selector: 'app-pedido-feito',
  imports: [DatePipe, ReaisPipe, Recado, RouterLink, TelefonePipe],
  templateUrl: './pedido-feito.html',
  styleUrl: './pedido-feito.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PedidoFeito {
  protected readonly sessao = inject(SessaoService);

  /** Vem do endereço: /pedidos/:codigo */
  readonly codigo = input.required<string>();

  protected readonly pedido = httpResource<Pedido>(
    () => `/api/pedidos/${encodeURIComponent(this.codigo())}`,
  );
  protected readonly erro = computed(() => mensagemDeErro(this.pedido.error()));
  protected readonly naoExiste = computed(
    () => (this.pedido.error() as HttpErrorResponse | undefined)?.status === 404,
  );
  protected readonly acabouDeFazer: boolean = history.state?.acabouDeFazer === true;
  protected readonly textoDoBotao = signal('Copiar link');

  protected async copiarLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      this.textoDoBotao.set('Link copiado');
    } catch {
      this.textoDoBotao.set('Copie pela barra de endereço');
    }
  }
}
