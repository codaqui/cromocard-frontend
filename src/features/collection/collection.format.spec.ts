import { describe, expect, it } from 'vitest';

import {
  formatMemberSince,
  formatPercent,
  formatPrice,
  formatVariation,
} from './collection.format';

const normalizeSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('formatPrice', () => {
  it('mostra o valor em reais sem centavos quando é inteiro, como no frame', () => {
    expect(normalizeSpaces(formatPrice('34250.00'))).toBe('R$ 34.250');
  });

  it('R7: com centavos, mostra sempre as duas casas', () => {
    expect([formatPrice('12.50'), formatPrice('1234.05')].map(normalizeSpaces)).toEqual([
      'R$ 12,50',
      'R$ 1.234,05',
    ]);
  });

  it('sem preço mostra o traço', () => {
    expect(formatPrice(null)).toBe('—');
  });
});

describe('formatPercent', () => {
  it('arredonda para inteiro', () => {
    expect(formatPercent(81.48)).toBe('81%');
  });
});

describe('formatVariation', () => {
  it('mostra o sinal e uma casa decimal', () => {
    expect([formatVariation(14.2), formatVariation(-3.25)]).toEqual(['+14,2%', '-3,3%']);
  });

  it('sem variação devolve null', () => {
    expect(formatVariation(null)).toBeNull();
  });
});

describe('formatMemberSince', () => {
  it('mostra o mês abreviado e o ano, sem mudar o dia pelo fuso', () => {
    expect(formatMemberSince('2026-10-01')).toBe('out. de 2026');
  });
});
