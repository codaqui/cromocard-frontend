import { describe, expect, it } from 'vitest';

import {
  formatMemberSince,
  formatPercent,
  formatPrice,
  formatPriceWithCents,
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

  it('CCD008 R11: o valor do álbum mostra sempre os centavos, como no frame 1160-23080', () => {
    expect(normalizeSpaces(formatPriceWithCents('12785.00'))).toBe('R$ 12.785,00');
  });

  it('sem preço mostra o traço', () => {
    expect(formatPrice(null)).toBe('—');
  });
});

describe('formatPercent', () => {
  it('CCD019 L3: arredonda para baixo, e 100% só com o álbum completo', () => {
    expect([
      formatPercent(81.48),
      formatPercent(57.5),
      formatPercent(99.9),
      formatPercent(100),
    ]).toEqual(['81%', '57%', '99%', '100%']);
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
