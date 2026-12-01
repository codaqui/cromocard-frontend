import { describe, expect, it } from 'vitest';

import {
  albumBuyMissingPathFor,
  albumDetailPathFor,
  albumRemovePathFor,
  cardProfilePathFor,
  listingDetailPathFor,
  marketplacePathFor,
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

  it('CCD035 L5: monta o endereço do remover álbum do menu do detalhe', () => {
    expect(albumRemovePathFor('copa')).toBe('/albuns/copa/remover');
  });
});
