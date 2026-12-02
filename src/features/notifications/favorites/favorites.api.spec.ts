import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { favoritesApi } from './favorites.api';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), put: vi.fn(), delete: vi.fn(), getPage: vi.fn() },
}));

const http = vi.mocked(api);
const emptyPage = { data: [], meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 } };

describe('favoritesApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('consulta, favorita e remove a carta pelas rotas de /me/favorites/cards (CCD056)', async () => {
    http.get.mockResolvedValue({ favorited: true });
    http.put.mockResolvedValue({ favorited: true });

    expect(await favoritesApi.status('cards', 'c1')).toEqual({ favorited: true });
    expect(await favoritesApi.add('cards', 'c1')).toEqual({ favorited: true });
    await favoritesApi.remove('cards', 'c1');

    expect(http.get.mock.calls).toEqual([['/me/favorites/cards/c1']]);
    expect(http.put.mock.calls).toEqual([['/me/favorites/cards/c1', {}]]);
    expect(http.delete.mock.calls).toEqual([['/me/favorites/cards/c1']]);
  });

  it('consulta, favorita e remove o álbum pelas rotas de /me/favorites/albums (CCD055)', async () => {
    http.get.mockResolvedValue({ favorited: false });
    http.put.mockResolvedValue({ favorited: true });
    http.delete.mockResolvedValue();

    expect(await favoritesApi.status('albums', 'a1')).toEqual({ favorited: false });
    expect(await favoritesApi.add('albums', 'a1')).toEqual({ favorited: true });
    expect(await favoritesApi.remove('albums', 'a1')).toBeUndefined();

    expect(http.get.mock.calls).toEqual([['/me/favorites/albums/a1']]);
    expect(http.put.mock.calls).toEqual([['/me/favorites/albums/a1', {}]]);
    expect(http.delete.mock.calls).toEqual([['/me/favorites/albums/a1']]);
  });

  it('consulta, favorita e remove o grupo pelas rotas de /me/favorites/groups (CCD057)', async () => {
    http.get.mockResolvedValue({ favorited: false });
    http.put.mockResolvedValue({ favorited: true });
    http.delete.mockResolvedValue();

    expect(await favoritesApi.status('groups', 'g1')).toEqual({ favorited: false });
    expect(await favoritesApi.add('groups', 'g1')).toEqual({ favorited: true });
    expect(await favoritesApi.remove('groups', 'g1')).toBeUndefined();

    expect(http.get.mock.calls).toEqual([['/me/favorites/groups/g1']]);
    expect(http.put.mock.calls).toEqual([['/me/favorites/groups/g1', {}]]);
    expect(http.delete.mock.calls).toEqual([['/me/favorites/groups/g1']]);
  });

  it('CCD055 CA12 e CA14, CCD056 CA13: lista a página pedida de cada tipo com a busca, de 20 em 20, e não manda q vazio', async () => {
    http.getPage.mockResolvedValue(emptyPage);

    await favoritesApi.list('cards', 'messi', 1);
    await favoritesApi.list('cards', '', 2);
    await favoritesApi.list('albums', 'copa', 3);
    await favoritesApi.list('groups', 'pokemon', 1);
    await favoritesApi.list('groups', '', 2);

    expect(http.getPage.mock.calls).toEqual([
      ['/me/favorites/cards', { q: 'messi', page: 1, pageSize: 20 }],
      ['/me/favorites/cards', { q: undefined, page: 2, pageSize: 20 }],
      ['/me/favorites/albums', { q: 'copa', page: 3, pageSize: 20 }],
      ['/me/favorites/groups', { q: 'pokemon', page: 1, pageSize: 20 }],
      ['/me/favorites/groups', { q: undefined, page: 2, pageSize: 20 }],
    ]);
  });

  it('CCD055 CA11, CCD056 CA12: busca o resumo dos favoritos', async () => {
    http.get.mockResolvedValue({ cards: 3, albums: 2, groups: 0, total: 5 });

    expect(await favoritesApi.summary()).toEqual({ cards: 3, albums: 2, groups: 0, total: 5 });
    expect(http.get.mock.calls).toEqual([['/me/favorites/summary']]);
  });
});
