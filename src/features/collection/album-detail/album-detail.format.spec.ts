import { describe, expect, it } from 'vitest';

import { formatAveragePrice, formatCardNumber, numberRangeOf } from './album-detail.format';

describe('formatCardNumber', () => {
  it('R9: número de um dígito ganha o zero do frame ("#01")', () => {
    expect(formatCardNumber('1')).toBe('#01');
    expect(formatCardNumber('7')).toBe('#07');
  });

  it('R9: os outros números aparecem como estão; sem número, "—"', () => {
    expect(formatCardNumber('10')).toBe('#10');
    expect(formatCardNumber('00')).toBe('#00');
    expect(formatCardNumber('G101')).toBe('#G101');
    expect(formatCardNumber(null)).toBe('—');
  });
});

describe('formatAveragePrice', () => {
  it('R9: o preço médio em reais, com centavos; sem preço, "—"', () => {
    expect(formatAveragePrice('4250.00').replace(/\s/g, ' ')).toBe('R$ 4.250,00');
    expect(formatAveragePrice('380.5').replace(/\s/g, ' ')).toBe('R$ 380,50');
    expect(formatAveragePrice(null)).toBe('—');
  });
});

describe('numberRangeOf', () => {
  it('R10: a faixa do "Ordenar por" vai do #01 ao total do álbum', () => {
    expect(numberRangeOf(54)).toBe('#01 a #54');
    expect(numberRangeOf(5)).toBe('#01 a #05');
  });
});
