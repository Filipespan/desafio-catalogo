import { ReaisPipe } from './reais.pipe';

describe('ReaisPipe', () => {
  it.each([
    [123456, 'R$ 1.234,56'],
    [5, 'R$ 0,05'],
  ])('mostra %s centavos como %s', (centavos, esperado) => {
    // O Intl usa um espaço que não quebra linha entre o R$ e o número.
    expect(new ReaisPipe().transform(centavos).replace('\u00a0', ' ')).toBe(esperado);
  });
});
