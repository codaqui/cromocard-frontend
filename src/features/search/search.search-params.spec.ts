import { describe, expect, it } from 'vitest';

import { isSearchTerm, searchParamsFrom, searchStateFrom } from './search.search-params';

const ALBUM = '0199a000-0000-7000-8000-000000002026';

describe('searchStateFrom', () => {
  it('lê o termo aparado, a aba e os filtros válidos da URL', () => {
    const params = new URLSearchParams({
      q: ' messi ',
      tipo: 'cartas',
      colecao: ALBUM,
      raridade: 'x',
    });

    expect(searchStateFrom(params)).toEqual({
      term: 'messi',
      tab: 'cartas',
      filters: { q: 'messi', albumId: ALBUM },
    });
  });

  it('L14: sem termo nem aba, abre a aba Tudo sem filtros', () => {
    expect(searchStateFrom(new URLSearchParams())).toEqual({ term: '', tab: 'tudo', filters: {} });
  });

  it('aba desconhecida volta para Tudo e termo curto não vira filtro', () => {
    expect(searchStateFrom(new URLSearchParams({ q: 'm', tipo: 'loja' }))).toMatchObject({
      tab: 'tudo',
      filters: {},
    });
  });
});

describe('searchParamsFrom', () => {
  it('grava os filtros só na aba Cartas', () => {
    const filters = { q: 'messi', albumId: ALBUM };

    expect(searchParamsFrom({ term: 'messi', tab: 'cartas', filters }).toString()).toBe(
      `q=messi&tipo=cartas&colecao=${ALBUM}`,
    );
    expect(searchParamsFrom({ term: 'messi', tab: 'usuarios', filters }).toString()).toBe(
      'q=messi&tipo=usuarios',
    );
  });
});

describe('isSearchTerm', () => {
  it('L1: aceita de 2 a 100 caracteres sem os espaços das pontas', () => {
    expect([' m ', 'me', 'm'.repeat(100), 'm'.repeat(101)].map(isSearchTerm)).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });
});
