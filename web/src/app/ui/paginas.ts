import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-paginas',
  imports: [RouterLink],
  template: `
    @if (total() > 1) {
      <nav aria-label="Páginas">
        @if (atual() > 1) {
          <a
            class="botao botao--claro"
            [routerLink]="[]"
            [queryParams]="{ pagina: atual() - 1 }"
            queryParamsHandling="merge"
            >Anterior</a
          >
        }
        <span>Página {{ atual() }} de {{ total() }}</span>
        @if (atual() < total()) {
          <a
            class="botao botao--claro"
            [routerLink]="[]"
            [queryParams]="{ pagina: atual() + 1 }"
            queryParamsHandling="merge"
            >Próxima</a
          >
        }
      </nav>
    }
  `,
  styles: `
    nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.75rem 1.25rem;
      margin-top: 2.5rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Paginas {
  readonly atual = input.required<number>();
  readonly total = input.required<number>();
}
