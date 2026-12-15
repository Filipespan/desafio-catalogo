import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

/** Espera a pessoa parar de digitar e põe a busca no endereço. Quem busca é a tela. */
@Component({
  selector: 'app-campo-de-busca',
  template: `
    <div class="campo">
      <label for="busca">{{ rotulo() }}</label>
      <input
        #campo
        id="busca"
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

  protected readonly digitado = new Subject<string>();

  constructor() {
    this.digitado
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((busca) => {
        void this.router.navigate([], {
          // Busca nova começa da primeira página. Null tira o campo do endereço.
          queryParams: { busca: busca || null, pagina: null },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      });
  }
}
