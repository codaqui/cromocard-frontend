import { describe, expect, it } from 'vitest';

import {
  albumDetailPathFor,
  cardProfilePathFor,
  catalogAlbumPathFor,
  groupChatPathFor,
  listingDetailPathFor,
} from './paths';

describe('paths', () => {
  it('R2: monta o endereço do perfil da carta', () => {
    expect(cardProfilePathFor('c1')).toBe('/cartas/c1');
  });

  it('CA3: monta o endereço do detalhe do anúncio', () => {
    expect(listingDetailPathFor('l1')).toBe('/anuncios/l1');
  });

  it('CCD055: monta o endereço da página pública do álbum e o do álbum na coleção', () => {
    expect(catalogAlbumPathFor('a1')).toBe('/catalogo/albuns/a1');
    expect(albumDetailPathFor('a1')).toBe('/albuns/a1');
  });

  it('CCD057 R13: monta o endereço do chat do grupo', () => {
    expect(groupChatPathFor('g1')).toBe('/comunidades/g1');
  });
});
