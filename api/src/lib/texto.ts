/** Tira acento e maiúscula: "Café" vira "cafe". */
export function normalizarParaBusca(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

/** "Café Serra Azul 250 g" vira "cafe-serra-azul-250-g". */
export function criarSlug(texto: string): string {
  return normalizarParaBusca(texto)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
