import { describe, expect, it } from 'vitest';

import { sellerListingsTabPath } from './useSellerListingsFilters';

describe('sellerListingsTabPath', () => {
  it('CA11: leva à aba pedida pela URL, e Todos fica sem parâmetro', () => {
    expect(sellerListingsTabPath('/vendedor/anuncios', 'ACTIVE')).toBe(
      '/vendedor/anuncios?aba=ativos',
    );
    expect(sellerListingsTabPath('/vendedor/anuncios', 'ALL')).toBe('/vendedor/anuncios');
  });
});
