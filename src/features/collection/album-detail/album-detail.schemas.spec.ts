import { describe, expect, it } from 'vitest';

import { cardQuantitySchema } from './album-detail.schemas';

const MESSAGE = 'Informe um número inteiro de 1 a 999.';

describe('cardQuantitySchema', () => {
  it('R5: aceita o inteiro de 1 a 999, com espaços em volta', () => {
    expect(cardQuantitySchema.safeParse('1').data).toBe(1);
    expect(cardQuantitySchema.safeParse(' 999 ').data).toBe(999);
  });

  it.each([
    ['negativo', '-1'],
    ['zero', '0'],
    ['decimal', '1.5'],
    ['texto', 'abc'],
    ['vazio', ''],
    ['acima de 999', '1000'],
    ['em notação científica', '1e2'],
  ])('CA2: recusa o valor %s com o alerta', (_name, value) => {
    expect(cardQuantitySchema.safeParse(value).error?.issues[0]?.message).toBe(MESSAGE);
  });
});
