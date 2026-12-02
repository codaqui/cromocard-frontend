import { describe, expect, it } from 'vitest';

import { albumProgressOf, extraCopiesAfterMarking } from './album-detail.progress';
import type { AlbumCardCounts } from './album-detail.types';

const COUNTS: AlbumCardCounts = {
  all: 54,
  owned: 44,
  missing: 10,
  duplicateCards: 6,
  extraCopies: 6,
};

describe('albumProgressOf', () => {
  it('CA1: 44 possuídas de 54 dão 81% (81,48 arredondado para baixo) e faltam 10', () => {
    expect(albumProgressOf(54, { owned: 44 })).toEqual({
      available: true,
      ownedCards: 44,
      totalCards: 54,
      missingCards: 10,
      percentage: 81,
    });
  });

  it('CA5: sem nenhuma possuída, 0% e faltam todas', () => {
    expect(albumProgressOf(54, { owned: 0 })).toMatchObject({ percentage: 0, missingCards: 54 });
  });

  it('CA11: 23 de 40 dão 57%, 999 de 1000 dão 99% e só o álbum completo chega a 100%', () => {
    expect(albumProgressOf(40, { owned: 23 })).toMatchObject({ percentage: 57 });
    expect(albumProgressOf(1000, { owned: 999 })).toMatchObject({ percentage: 99 });
    expect(albumProgressOf(54, { owned: 54 })).toMatchObject({ percentage: 100, missingCards: 0 });
  });

  it('L4: faltantes é o total do álbum menos as possuídas, e não as cartas cadastradas', () => {
    expect(albumProgressOf(73, { owned: 2 })).toMatchObject({ missingCards: 71, percentage: 2 });
  });

  it('R2: mais possuídas que o total cadastrado param em 100%, sem faltante negativa', () => {
    expect(albumProgressOf(2, { owned: 3 })).toMatchObject({ percentage: 100, missingCards: 0 });
  });

  it('CA4: álbum sem total de cartas fica indisponível, com as possuídas dele', () => {
    expect(albumProgressOf(0, { owned: 3 })).toEqual({ available: false, ownedCards: 3 });
  });
});

describe('extraCopiesAfterMarking', () => {
  it('CA6: Repetida numa possuída soma uma cópia a mais', () => {
    expect(extraCopiesAfterMarking(COUNTS, { status: 'OWNED', quantity: 1 }, 'DUPLICATE')).toEqual({
      ...COUNTS,
      extraCopies: 7,
    });
  });

  it('CA6: Possuo numa repetida de 3 tira as 2 cópias a mais', () => {
    expect(
      extraCopiesAfterMarking(COUNTS, { status: 'DUPLICATE', quantity: 3 }, 'OWNED').extraCopies,
    ).toBe(4);
  });

  it('CA6: Falta numa repetida de 2 tira a cópia a mais, e numa possuída não muda nada', () => {
    const fromDuplicate = { status: 'DUPLICATE', quantity: 2 } as const;
    expect(extraCopiesAfterMarking(COUNTS, fromDuplicate, 'MISSING').extraCopies).toBe(5);
    expect(
      extraCopiesAfterMarking(COUNTS, { status: 'OWNED', quantity: 1 }, 'MISSING').extraCopies,
    ).toBe(6);
  });
});
