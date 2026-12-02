import { describe, expect, it } from 'vitest';

import {
  albumActionPathFor,
  albumBuyMissingPathFor,
  albumDetailPathFor,
  albumRemovePathFor,
  cardProfilePathFor,
  catalogAlbumPathFor,
  groupPathFor,
  groupShareUrlFor,
  listingDetailPathFor,
  marketplacePathFor,
  paths,
  sharedAlbumPathFor,
} from './paths';

describe('paths', () => {
  it('CCD001 R19: o marketplace na ordem Mais recentes', () => {
    expect(marketplacePathFor({ sort: 'recentes' })).toBe('/marketplace?ordem=recentes');
  });

  it('CCD007 R12: monta o endereço do detalhe do álbum', () => {
    expect(albumDetailPathFor('a1')).toBe('/albuns/a1');
  });

  it('CCD008 R13: monta o endereço de Resetar progresso do menu do álbum', () => {
    expect(albumActionPathFor(paths.albumReset, 'a1')).toBe('/albuns/a1/resetar');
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

  it('CCD020 R4: monta o link público do álbum com o nome de usuário e o id do álbum', () => {
    expect(sharedAlbumPathFor('elisa.raras', 'copa')).toBe('/u/elisa.raras/albuns/copa');
    expect(sharedAlbumPathFor('a b', 'copa')).toBe('/u/a%20b/albuns/copa');
  });

  it('CCD055: monta o endereço da página pública do álbum e o do álbum na coleção', () => {
    expect(catalogAlbumPathFor('a1')).toBe('/catalogo/albuns/a1');
    expect(albumDetailPathFor('a1')).toBe('/albuns/a1');
  });

  it('CCD039 R11: monta o endereço e o link fixo do grupo', () => {
    expect(groupPathFor('g1')).toBe('/comunidades/g1');
    expect(groupShareUrlFor('g1')).toBe(`${window.location.origin}/comunidades/g1`);
  });
});
