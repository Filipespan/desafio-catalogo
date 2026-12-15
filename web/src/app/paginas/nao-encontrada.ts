import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Recado } from '../ui/recado';

@Component({
  selector: 'app-nao-encontrada',
  imports: [Recado, RouterLink],
  template: `
    <app-recado
      titulo="Esta página não existe"
      texto="O endereço pode ter mudado ou estar incompleto."
    >
      <a class="botao" routerLink="/">Ver o catálogo</a>
    </app-recado>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NaoEncontrada {}
