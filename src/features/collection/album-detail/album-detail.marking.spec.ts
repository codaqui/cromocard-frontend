import { describe, expect, it } from 'vitest';

import { countsAfterMarking, markedCard } from './album-detail.marking';
import type { AlbumCardCounts } from './album-detail.types';

const COUNTS: AlbumCardCounts = {
  all: 54,
  owned: 43,
  missing: 11,
  duplicateCards: 7,
  extraCopies: 7,
};

describe('markedCard', () => {
  it('CA1: Possuo deixa a carta com 1 unidade', () => {
    expect(markedCard({ cardId: '9', status: 'MISSING', quantity: 0 }, 'OWNED')).toEqual({
      cardId: '9',
      status: 'OWNED',
      quantity: 1,
    });
  });

  it('CA11: Possuo numa repetida de 3 volta a 1 unidade', () => {
    expect(markedCard({ status: 'DUPLICATE', quantity: 3 }, 'OWNED')).toEqual({
      status: 'OWNED',
      quantity: 1,
    });
  });

  it('CA3: Falta zera a quantidade', () => {
    expect(markedCard({ status: 'OWNED', quantity: 1 }, 'MISSING')).toEqual({
      status: 'MISSING',
      quantity: 0,
    });
  });

  it('CA5 e CA6: Repetida leva a 2 unidades, da possuída ou da faltante', () => {
    expect(markedCard({ status: 'OWNED', quantity: 1 }, 'DUPLICATE').quantity).toBe(2);
    expect(markedCard({ status: 'MISSING', quantity: 0 }, 'DUPLICATE').quantity).toBe(2);
  });
});

describe('countsAfterMarking', () => {
  it('CA1: Possuo numa faltante soma em Possuo e tira de Faltantes', () => {
    expect(countsAfterMarking(COUNTS, 'MISSING', 'OWNED')).toEqual({
      all: 54,
      owned: 44,
      missing: 10,
      duplicateCards: 7,
      extraCopies: 7,
    });
  });

  it('CA6: Repetida numa faltante soma em Possuo e em Repetidas', () => {
    expect(countsAfterMarking(COUNTS, 'MISSING', 'DUPLICATE')).toEqual({
      all: 54,
      owned: 44,
      missing: 10,
      duplicateCards: 8,
      extraCopies: 7,
    });
  });

  it('CA5: Repetida numa possuída só soma em Repetidas', () => {
    expect(countsAfterMarking(COUNTS, 'OWNED', 'DUPLICATE')).toEqual({
      ...COUNTS,
      duplicateCards: 8,
    });
  });

  it('CA11: Possuo numa repetida só tira de Repetidas', () => {
    expect(countsAfterMarking(COUNTS, 'DUPLICATE', 'OWNED')).toEqual({
      ...COUNTS,
      duplicateCards: 6,
    });
  });

  it('CA3 e L7: Falta numa repetida tira de Possuo e de Repetidas', () => {
    expect(countsAfterMarking(COUNTS, 'DUPLICATE', 'MISSING')).toEqual({
      all: 54,
      owned: 42,
      missing: 12,
      duplicateCards: 6,
      extraCopies: 7,
    });
  });
});
