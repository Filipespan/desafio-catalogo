import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Tela vazia ou com erro: diz o que houve e, dentro dela, vai o botão do que fazer. */
@Component({
  selector: 'app-recado',
  template: `
    <h2>{{ titulo() }}</h2>
    @if (texto()) {
      <p>{{ texto() }}</p>
    }
    <ng-content />
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 0.75rem;
      padding: clamp(1.5rem, 5vw, 3rem);
      border-radius: 0.5rem;
      background: var(--neblina);
    }
    p {
      margin: 0 0 0.5rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recado {
  readonly titulo = input.required<string>();
  readonly texto = input('');
}
