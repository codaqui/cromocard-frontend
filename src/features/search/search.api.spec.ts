import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { searchApi } from './search.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), getPage: vi.fn() } }));

const calls = (method: 'get' | 'getPage') => vi.mocked(api)[method].mock.calls;

describe('searchApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('pede o resumo e as abas de grupo de 8 em 8', () => {
    void searchApi.summary('charizard');
    void searchApi.group('usuarios', 'charizard', 2);
    void searchApi.group('albuns', 'charizard', 1);

    expect(calls('get')).toContainEqual(['/search', { q: 'charizard' }]);
    expect(calls('getPage')).toContainEqual([
      '/search/users',
      { q: 'charizard', page: 2, pageSize: 8 },
    ]);
    expect(calls('getPage')).toContainEqual([
      '/search/albums',
      { q: 'charizard', page: 1, pageSize: 8 },
    ]);
  });

  it('pede as cartas do catálogo com os filtros e as opções deles', () => {
    void searchApi.cards({ q: 'messi', rarityId: 'r1' }, 1);
    void searchApi.albums();
    void searchApi.categories();
    void searchApi.rarities();
    void searchApi.languages();

    expect(calls('getPage')).toContainEqual([
      '/search/cards',
      { q: 'messi', rarityId: 'r1', page: 1, pageSize: 8 },
    ]);
    expect(calls('getPage')).toContainEqual(['/albums', { pageSize: 100 }]);
    expect(calls('get').map(([path]) => path)).toEqual([
      '/categories/default',
      '/rarities',
      '/languages',
    ]);
  });
});
