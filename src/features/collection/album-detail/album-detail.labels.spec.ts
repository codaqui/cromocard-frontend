import { describe, expect, it } from 'vitest';

import { albumDetailTexts, albumProgressTexts, cardStatusLabel } from './album-detail.labels';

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

describe('albumProgressTexts', () => {
  it('CA1: "81% Concluído", "cartas colecionadas" e "(Faltam apenas 10 cartas)"', () => {
    expect(albumProgressTexts.completed(81)).toBe('81% Concluído');
    expect(albumProgressTexts.collected(54)).toBe('cartas colecionadas');
    expect(albumProgressTexts.missing(10)).toBe('(Faltam apenas 10 cartas)');
  });

  it('R3: com uma carta, o texto fica no singular', () => {
    expect(albumProgressTexts.collected(1)).toBe('carta colecionada');
    expect(albumProgressTexts.missing(1)).toBe('(Falta apenas 1 carta)');
  });

  it('R10: "NO ÁLBUM" leva o percentual, e sem ele só as cartas (L12)', () => {
    expect(albumProgressTexts.ownedUnit(44, 81)).toBe('cartas (81%)');
    expect(albumProgressTexts.ownedUnit(1, 1)).toBe('carta (1%)');
    expect(albumProgressTexts.ownedUnit(3)).toBe('cartas');
  });
});
