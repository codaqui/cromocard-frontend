import { describe, expect, it } from 'vitest';

import { albumDetailPathFor, cardProfilePathFor, listingDetailPathFor } from './paths';

describe('paths', () => {
  it('CCD007 R12: monta o endereço do detalhe do álbum', () => {
    expect(albumDetailPathFor('a1')).toBe('/albuns/a1');
  });

  it('R2: monta o endereço do perfil da carta', () => {
    expect(cardProfilePathFor('c1')).toBe('/cartas/c1');
  });

  it('CA3: monta o endereço do detalhe do anúncio', () => {
    expect(listingDetailPathFor('l1')).toBe('/anuncios/l1');
  });
});
