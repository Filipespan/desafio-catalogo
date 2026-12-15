import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CarrinhoService } from '../../core/carrinho.service';
import { LinhasDoPedidoService } from '../../core/linhas-do-pedido.service';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { Quantidade } from '../../ui/quantidade';
import { ReaisPipe } from '../../ui/reais.pipe';
import { Recado } from '../../ui/recado';

@Component({
  selector: 'app-pedido',
  imports: [Quantidade, ReaisPipe, Recado, RouterLink],
  providers: [LinhasDoPedidoService],
  templateUrl: './pedido.html',
  styleUrl: './pedido.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaDoPedido {
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly pedido = inject(LinhasDoPedidoService);
  protected readonly erro = computed(() => mensagemDeErro(this.pedido.erro()));
}
