import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MeusPedidosService } from '../../core/meus-pedidos.service';
import { ReaisPipe } from '../../ui/reais.pipe';
import { Recado } from '../../ui/recado';

@Component({
  selector: 'app-meus-pedidos',
  imports: [DatePipe, ReaisPipe, Recado, RouterLink],
  template: `
    <h1>Meus pedidos</h1>
    @if (meusPedidos.pedidos().length) {
      <p>Pedidos feitos neste aparelho.</p>
      <ul class="lista-de-pedidos">
        @for (pedido of meusPedidos.pedidos(); track pedido.codigo) {
          <li>
            <a [routerLink]="['/pedidos', pedido.codigo]">Pedido nº&nbsp;{{ pedido.numero }}</a>
            <span class="apagado">{{ pedido.criadoEm | date: "dd/MM/yyyy 'às' HH:mm" }}</span>
            <strong class="numero">{{ pedido.totalCentavos | reais }}</strong>
          </li>
        }
      </ul>
    } @else {
      <app-recado
        titulo="Nenhum pedido neste aparelho"
        texto="Os pedidos que você finalizar aqui aparecem nesta página. Para ver um pedido feito em outro aparelho, abra o link dele."
      >
        <a class="botao" routerLink="/">Ver o catálogo</a>
      </app-recado>
    }
  `,
  styles: `
    h1 {
      margin-bottom: 1rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeusPedidos {
  protected readonly meusPedidos = inject(MeusPedidosService);
}
