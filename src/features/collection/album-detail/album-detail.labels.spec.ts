import { describe, expect, it } from 'vitest';

import { albumDetailTexts, cardStatusLabel } from './album-detail.labels';

describe('cardStatusLabel', () => {
  it('R5: possuo aparece "NO ÁLBUM" e faltante aparece "FALTANDO"', () => {
    expect(cardStatusLabel({ status: 'OWNED', quantity: 1 })).toBe('NO ÁLBUM');
    expect(cardStatusLabel({ status: 'MISSING', quantity: 0 })).toBe('FALTANDO');
  });

  it('R5: a repetida mostra as cópias além da primeira, como "Qtd: 3" com "2 REPETIDAS" no frame', () => {
    expect(cardStatusLabel({ status: 'DUPLICATE', quantity: 3 })).toBe('2 REPETIDAS');
  });

  it('L14: com uma cópia a mais, o selo fica no singular', () => {
    expect(cardStatusLabel({ status: 'DUPLICATE', quantity: 2 })).toBe('1 REPETIDA');
  });
});

describe('albumDetailTexts', () => {
  it('R10: "Exibindo <n> de <total> itens"', () => {
    expect(albumDetailTexts.showing(24, 54)).toBe('Exibindo 24 de 54 itens');
  });
});
