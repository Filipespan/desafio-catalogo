import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Subject, debounceTime, filter } from 'rxjs';

/**
 * Espera a pessoa parar de digitar e põe a busca no endereço. Quem busca é a tela.
 * No topo da loja, `destino` leva para o catálogo de qualquer página.
 */
@Component({
  selector: 'app-campo-de-busca',
  template: `
    <div class="campo">
      <label [attr.for]="campoId()" [class.so-leitor]="semRotulo()">{{ rotulo() }}</label>
      <input
        #campo
        [id]="campoId()"
        class="entrada"
        type="search"
        autocomplete="off"
        maxlength="100"
        [placeholder]="exemplo()"
        [value]="valor()"
        (input)="digitado.next(campo.value.trim())"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampoDeBusca {
  private readonly router = inject(Router);

  readonly rotulo = input.required<string>();
  readonly exemplo = input('');
  readonly valor = input('');
  readonly campoId = input('busca');
  readonly semRotulo = input(false);
  readonly destino = input<string>();

  protected readonly digitado = new Subject<string>();

  constructor() {
    this.digitado
      .pipe(
        debounceTime(300),
        filter((busca) => busca !== this.valor()),
        takeUntilDestroyed(),
      )
      .subscribe((busca) => {
        const aqui = this.router.url.split('?')[0];
        const destino = this.destino() ?? aqui;
        void this.router.navigate([destino], {
          // Busca nova começa da primeira página. Null tira o campo do endereço.
          queryParams: { busca: busca || null, pagina: null },
          queryParamsHandling: 'merge',
          // Só troca o endereço atual se a pessoa já estava lá. Assim o "voltar" funciona.
          replaceUrl: destino === aqui,
        });
      });
  }
}
