import { Pipe, PipeTransform } from '@angular/core';

const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Recebe centavos (número inteiro) e mostra como R$ 1.234,56. */
@Pipe({ name: 'reais' })
export class ReaisPipe implements PipeTransform {
  transform(centavos: number): string {
    return formato.format(centavos / 100);
  }
}
