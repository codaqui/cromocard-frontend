import { describe, expect, it } from 'vitest';

import { formatFavoritePrice } from './favorites.format';

describe('formatFavoritePrice', () => {
  it('R12: mostra o preço sempre com centavos, como no Figma', () => {
    expect(formatFavoritePrice('1790.00')).toBe('R$ 1.790,00');
    expect(formatFavoritePrice('720.5')).toBe('R$ 720,50');
  });
});
