import { httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Categoria } from './modelos';

/** As categorias aparecem no menu, na vitrine e no rodapé. Aqui elas são buscadas uma vez só. */
@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private readonly resposta = httpResource<Categoria[]>(() => '/api/categorias');

  /** Sem resposta a lista fica vazia, e a loja continua funcionando pelo "Todos os produtos". */
  lista(): Categoria[] {
    return this.resposta.hasValue() ? this.resposta.value() : [];
  }
}
