import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CarrinhoService } from '../../core/carrinho.service';
import { LinhasDoPedidoService } from '../../core/linhas-do-pedido.service';
import { mensagemDeErro } from '../../core/mensagem-de-erro';
import { MeusPedidosService } from '../../core/meus-pedidos.service';
import { Pedido } from '../../core/modelos';
import { SessaoService } from '../../core/sessao.service';
import { ReaisPipe } from '../../ui/reais.pipe';
import { Recado } from '../../ui/recado';

@Component({
  selector: 'app-revisao',
  imports: [ReactiveFormsModule, ReaisPipe, Recado, RouterLink],
  providers: [LinhasDoPedidoService],
  templateUrl: './revisao.html',
  styleUrl: './revisao.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Revisao {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly meusPedidos = inject(MeusPedidosService);
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly pedido = inject(LinhasDoPedidoService);
  protected readonly sessao = inject(SessaoService);

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    nome: ['', [Validators.required, Validators.pattern(/\S.*\S.*\S/), Validators.maxLength(120)]],
    // Aceita com ou sem parênteses, espaço e traço, desde que tenha 10 ou 11 números.
    telefone: ['', [Validators.required, Validators.pattern(/^(\D*\d){10,11}\D*$/)]],
    email: ['', [Validators.email, Validators.maxLength(160)]],
  });

  protected readonly enviando = signal(false);
  protected readonly falha = signal('');
  protected readonly erroDaLista = computed(() => mensagemDeErro(this.pedido.erro()));

  protected invalido(campo: 'nome' | 'telefone' | 'email'): boolean {
    const controle = this.formulario.controls[campo];
    return controle.invalid && controle.touched;
  }

  protected finalizar(): void {
    // O botão já fica desligado durante o envio. Se mesmo assim chegarem dois
    // envios, a chave do pedido faz o servidor gravar só um.
    if (this.enviando()) return;

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      const primeiro = Object.entries(this.formulario.controls).find(([, campo]) => campo.invalid);
      if (primeiro) document.getElementById(primeiro[0])?.focus();
      return;
    }

    const { nome, telefone, email } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.falha.set('');

    this.http
      .post<Pedido>('/api/pedidos', {
        chaveIdempotencia: this.carrinho.chave(),
        cliente: { nome, telefone, email: email || undefined },
        itens: this.carrinho.itens(),
      })
      .subscribe({
        next: (pedido) => void this.concluir(pedido),
        error: (erro: HttpErrorResponse) => {
          this.enviando.set(false);
          this.falha.set(mensagemDeErro(erro));
          // Faltou estoque: busca os números novos para marcar o produto na lista.
          if (erro.status === 409 || erro.status === 404) this.pedido.recarregar();
        },
      });
  }

  private async concluir(pedido: Pedido): Promise<void> {
    if (!this.sessao.ehVendedor()) this.meusPedidos.guardar(pedido);
    await this.router.navigate(['/pedidos', pedido.codigo], {
      state: { acabouDeFazer: true },
      replaceUrl: true,
    });
    this.carrinho.limpar();
  }
}
