import { describe, expect, it } from 'vitest';

import { exploreLabels } from './explore.labels';

describe('exploreLabels.total', () => {
  it('R6: usa o singular para um anúncio só', () => {
    expect(exploreLabels.total(1)).toBe('1 anúncio');
  });

  it('R6, R14: usa o plural para nenhum anúncio e separa o milhar como no Figma', () => {
    expect([exploreLabels.total(0), exploreLabels.total(2384)]).toEqual([
      '0 anúncios',
      '2.384 anúncios',
    ]);
  });
});
