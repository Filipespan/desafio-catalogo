import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { SessaoService } from '../../core/sessao.service';

@Component({
  selector: 'app-entrar',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Entrar como vendedor</h1>
    <p>Para ver o estoque exato, registrar pedidos para clientes e consultar todos os pedidos.</p>

    <form [formGroup]="formulario" (ngSubmit)="entrar()" novalidate>
      @if (venceu() && !falha()) {
        <p class="problema" role="status">Seu login venceu. Entre de novo para continuar.</p>
      }
      <div class="campo">
        <label for="email">E-mail</label>
        <input
          id="email"
          class="entrada"
          type="email"
          formControlName="email"
          autocomplete="username"
        />
      </div>
      <div class="campo">
        <label for="senha">Senha</label>
        <input
          id="senha"
          class="entrada"
          type="password"
          formControlName="senha"
          autocomplete="current-password"
        />
      </div>
      @if (falha()) {
        <p class="problema" role="alert">{{ falha() }}</p>
      }
      <button type="submit" class="botao" [disabled]="enviando()">
        {{ enviando() ? 'Entrando…' : 'Entrar' }}
      </button>
    </form>
  `,
  styles: `
    form {
      display: grid;
      gap: 1rem;
      max-width: 24rem;
      margin-top: 1.5rem;
    }
    form p {
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Entrar {
  private readonly sessao = inject(SessaoService);
  private readonly router = inject(Router);

  readonly venceu = input<string>();

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    email: ['', Validators.required],
    senha: ['', Validators.required],
  });
  protected readonly enviando = signal(false);
  protected readonly falha = signal('');

  protected entrar(): void {
    if (this.enviando()) return;
    if (this.formulario.invalid) {
      this.falha.set('Preencha o e-mail e a senha.');
      return;
    }

    const { email, senha } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.falha.set('');
    this.sessao.entrar(email, senha).subscribe({
      next: () => void this.router.navigateByUrl('/vendedor/pedidos'),
      error: (erro: unknown) => {
        this.enviando.set(false);
        this.falha.set(mensagemDeErro(erro));
      },
    });
  }
}
