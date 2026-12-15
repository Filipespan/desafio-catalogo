import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { Pagina, Pedido } from '../../core/modelos';
import { CampoDeBusca } from '../../ui/campo-de-busca';
import { Paginas } from '../../ui/paginas';
import { ReaisPipe } from '../../ui/reais.pipe';
import { Recado } from '../../ui/recado';
import { TelefonePipe } from '../../ui/telefone.pipe';

@Component({
  selector: 'app-pedidos-do-vendedor',
  imports: [CampoDeBusca, DatePipe, Paginas, ReaisPipe, Recado, RouterLink, TelefonePipe],
  template: `
    <h1>Pedidos</h1>
    <app-campo-de-busca
      rotulo="Buscar pelo cliente ou número"
      exemplo="Ex.: Maria ou 12"
      [valor]="busca() ?? ''"
    />

    @if (pedidos.isLoading()) {
      <p role="status">Carregando pedidos…</p>
      <div class="esqueleto espera" aria-hidden="true"></div>
    } @else if (pedidos.error()) {
      <app-recado role="alert" titulo="Não deu para carregar os pedidos" [texto]="erro()">
        <button type="button" class="botao" (click)="pedidos.reload()">Tentar de novo</button>
      </app-recado>
    } @else if (pedidos.hasValue()) {
      @let resultado = pedidos.value();
      @if (resultado.itens.length) {
        <p role="status">{{ resultado.total === 1 ? '1 pedido' : resultado.total + ' pedidos' }}</p>
        <ul class="lista-de-pedidos">
          @for (pedido of resultado.itens; track pedido.codigo) {
            <li>
              <a [routerLink]="['/pedidos', pedido.codigo]"
                >Nº {{ pedido.numero }}, {{ pedido.clienteNome }}</a
              >
              <strong class="numero">{{ pedido.totalCentavos | reais }}</strong>
              <span class="apagado">{{ pedido.criadoEm | date: "dd/MM/yyyy 'às' HH:mm" }}</span>
              <span class="apagado detalhe">{{ pedido.clienteTelefone | telefone }}</span>
              <span class="apagado detalhe">{{
                pedido.vendedor
                  ? 'Registrado por ' + pedido.vendedor.nome
                  : 'Feito pelo cliente no site'
              }}</span>
            </li>
          }
        </ul>
        <app-paginas [atual]="resultado.pagina" [total]="resultado.totalDePaginas" />
      } @else {
        <app-recado
          role="status"
          titulo="Nenhum pedido encontrado"
          [texto]="
            busca()
              ? 'Confira o nome ou o número e tente de novo.'
              : 'Os pedidos finalizados aparecem aqui.'
          "
        />
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
    h1 {
      margin-bottom: 1rem;
    }
    app-campo-de-busca {
      display: block;
      max-width: 28rem;
      margin-bottom: 1rem;
    }
    .espera {
      height: 16rem;
    }
    .detalhe {
      grid-column: 1 / -1;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PedidosDoVendedor {
  readonly busca = input<string>();
  readonly pagina = input<string>();

  protected readonly pedidos = httpResource<Pagina<Pedido>>(() => ({
    url: '/api/pedidos',
    params: { busca: this.busca() ?? '', pagina: this.pagina() ?? 1 },
  }));
  protected readonly erro = computed(() => mensagemDeErro(this.pedidos.error()));
}
