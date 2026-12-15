import { Pipe, PipeTransform } from '@angular/core';

/** O banco guarda só os números; na tela vira (11) 91234-5678. */
@Pipe({ name: 'telefone' })
export class TelefonePipe implements PipeTransform {
  transform(digitos: string): string {
    return digitos.replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  }
}
