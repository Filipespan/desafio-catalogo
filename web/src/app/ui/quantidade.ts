import { ChangeDetectionStrategy, Component, input, model, signal } from '@angular/core';

/** Escolhe de 1 até o estoque, pelos botões ou digitando. Fora disso, corrige e avisa. */
@Component({
  selector: 'app-quantidade',
  template: `
    <div class="controle" role="group" [attr.aria-label]="'Quantidade de ' + nome()">
      <button
        type="button"
        aria-label="Diminuir"
        [disabled]="valor() <= 1"
        (click)="mudar(valor() - 1)"
      >
        −
      </button>
      <input
        #campo
        type="text"
        inputmode="numeric"
        autocomplete="off"
        aria-label="Quantidade"
        [value]="valor()"
        (change)="campo.value = '' + mudar(lerNumero(campo.value))"
      />
      <button
        type="button"
        aria-label="Aumentar"
        [disabled]="valor() >= maximo()"
        (click)="mudar(valor() + 1)"
      >
        +
      </button>
    </div>
    <small role="status">{{ aviso() }}</small>
  `,
  styles: `
    .controle {
      display: inline-flex;
      border: 2px solid var(--tinta);
      border-radius: 0.5rem;
      overflow: hidden;
    }
    button,
    input {
      width: 2.75rem;
      height: 2.75rem;
      border: 0;
      background: #fff;
      color: inherit;
      font: inherit;
      font-weight: 600;
      text-align: center;
    }
    input {
      width: 3.25rem;
      font-variant-numeric: tabular-nums;
    }
    button {
      font-size: 1.375rem;
      line-height: 1;
      cursor: pointer;
    }
    button:hover {
      background: var(--neblina);
    }
    button:disabled {
      color: var(--linha);
      cursor: not-allowed;
    }
    :focus-visible {
      outline-offset: -4px;
    }
    small {
      display: block;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--alerta);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Quantidade {
  readonly nome = input.required<string>();
  readonly maximo = input.required<number>();
  readonly valor = model.required<number>();

  protected readonly aviso = signal('');

  protected lerNumero(texto: string): number {
    return /^-?\d+$/.test(texto.trim()) ? Number(texto) : NaN;
  }

  /** Devolve a quantidade que ficou valendo. */
  protected mudar(pedida: number): number {
    const maximo = Math.max(1, this.maximo());
    let valida = pedida;
    this.aviso.set('');

    if (Number.isNaN(pedida)) {
      valida = this.valor();
      this.aviso.set('Use só números inteiros.');
    } else if (pedida < 1) {
      valida = 1;
      this.aviso.set('A quantidade mínima é 1.');
    } else if (pedida > maximo) {
      valida = maximo;
      this.aviso.set(`Só dá para pedir até ${maximo}.`);
    }

    this.valor.set(valida);
    return valida;
  }
}
