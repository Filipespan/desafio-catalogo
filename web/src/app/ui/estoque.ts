import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SessaoService } from '../core/sessao.service';

const POUCAS_UNIDADES = 5;

/** O cliente vê se tem ou não. O vendedor vê a quantidade exata, para responder na hora. */
@Component({
  selector: 'app-estoque',
  template: `<span [class.problema]="quantidade() <= ${POUCAS_UNIDADES}">{{ texto() }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Estoque {
  private readonly sessao = inject(SessaoService);
  readonly quantidade = input.required<number>();

  protected readonly texto = computed(() => {
    const quantidade = this.quantidade();
    if (quantidade === 0) return 'Esgotado';
    if (this.sessao.ehVendedor()) return `${quantidade} em estoque`;
    if (quantidade === 1) return 'Última unidade';
    return quantidade <= POUCAS_UNIDADES ? `Últimas ${quantidade} unidades` : 'Em estoque';
  });
}
