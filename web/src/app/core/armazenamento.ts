/** Lê do localStorage. Se não há nada, ou se o conteúdo está estragado, devolve o padrão. */
export function ler<T>(chave: string, padrao: T, valido: (valor: unknown) => boolean): T {
  try {
    const valor: unknown = JSON.parse(localStorage.getItem(chave) ?? 'null');
    return valido(valor) ? (valor as T) : padrao;
  } catch {
    return padrao;
  }
}

export function gravar(chave: string, valor: unknown): void {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem espaço ou bloqueado pelo navegador: a página continua funcionando sem guardar.
  }
}
