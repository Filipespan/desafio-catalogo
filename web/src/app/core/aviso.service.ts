import { Injectable, signal } from '@angular/core';

/** Mensagem curta no pé da tela, para confirmar algo que a pessoa acabou de fazer. */
@Injectable({ providedIn: 'root' })
export class AvisoService {
  private relogio?: ReturnType<typeof setTimeout>;
  private readonly texto = signal<string | null>(null);

  readonly mensagem = this.texto.asReadonly();

  mostrar(mensagem: string): void {
    clearTimeout(this.relogio);
    this.texto.set(mensagem);
    this.relogio = setTimeout(() => this.texto.set(null), 4000);
  }

  esconder(): void {
    clearTimeout(this.relogio);
    this.texto.set(null);
  }
}
