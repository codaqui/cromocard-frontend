import { describe, expect, it } from 'vitest';

import { paths } from './paths';

import {
  albumActionPathFor,
  albumDetailPathFor,
  cardProfilePathFor,
  listingDetailPathFor,
} from './paths';

describe('paths', () => {
  it('CCD007 R12: monta o endereço do detalhe do álbum', () => {
    expect(albumDetailPathFor('a1')).toBe('/albuns/a1');
  });

  it('CCD008 R13: monta os endereços das ações do menu do álbum', () => {
    expect([
      albumActionPathFor(paths.albumReset, 'a1'),
      albumActionPathFor(paths.albumRemove, 'a1'),
    ]).toEqual(['/albuns/a1/resetar', '/albuns/a1/remover']);
  });

  it('R2: monta o endereço do perfil da carta', () => {
    expect(cardProfilePathFor('c1')).toBe('/cartas/c1');
  });

  it('CA3: monta o endereço do detalhe do anúncio', () => {
    expect(listingDetailPathFor('l1')).toBe('/anuncios/l1');
  });
});
