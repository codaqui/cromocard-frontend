import { describe, expect, it } from 'vitest';

import { cardQuantitySchema } from './collection-cards.schemas';

describe('cardQuantitySchema', () => {
  it('R5: aceita de 1 a 999, com espaços em volta', () => {
    expect(['1', ' 3 ', '999'].map((value) => cardQuantitySchema.parse(value))).toEqual([
      1, 3, 999,
    ]);
  });

  it.each(['0', '-1', '1.5', '1000', '', 'dois'])(
    'CA5: recusa "%s" com "Informe um número inteiro de 1 a 999."',
    (value) => {
      expect(cardQuantitySchema.safeParse(value).error?.issues[0]?.message).toBe(
        'Informe um número inteiro de 1 a 999.',
      );
    },
  );
});
