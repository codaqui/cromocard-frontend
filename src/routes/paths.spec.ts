import { describe, expect, it } from 'vitest';

import {
  albumBuyMissingPathFor,
  albumDetailPathFor,
  cardProfilePathFor,
  listingDetailPathFor,
  marketplacePathFor,
  sharedAlbumPathFor,
} from './paths';

describe('paths', () => {
  it('CCD001 R19: o marketplace na ordem Mais recentes', () => {
    expect(marketplacePathFor({ sort: 'recentes' })).toBe('/marketplace?ordem=recentes');
  });

  it('R2: monta o endereço do perfil da carta', () => {
    expect(cardProfilePathFor('c1')).toBe('/cartas/c1');
  });

  it('CA3: monta o endereço do detalhe do anúncio', () => {
    expect(listingDetailPathFor('l1')).toBe('/anuncios/l1');
  });

  it('CCD013 R2: monta o endereço do detalhe do álbum da coleção e do comprar faltantes', () => {
    expect(albumDetailPathFor('copa')).toBe('/albuns/copa');
    expect(albumBuyMissingPathFor('copa')).toBe('/albuns/copa/comprar-faltantes');
  });

  it('CCD020 R4: monta o link público do álbum com o nome de usuário e o id do álbum', () => {
    expect(sharedAlbumPathFor('elisa.raras', 'copa')).toBe('/u/elisa.raras/albuns/copa');
    expect(sharedAlbumPathFor('a b', 'copa')).toBe('/u/a%20b/albuns/copa');
  });
});
