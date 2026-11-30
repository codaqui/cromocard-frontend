import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { favoritesApi } from './favorites.api';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), put: vi.fn(), delete: vi.fn(), getPage: vi.fn() },
}));

const http = vi.mocked(api);

describe('favoritesApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('consulta, favorita e remove a carta pelas rotas de /me/favorites/cards (CCD056)', async () => {
    http.get.mockResolvedValue({ favorited: true });
    http.put.mockResolvedValue({ favorited: true });

    expect(await favoritesApi.cardStatus('c1')).toEqual({ favorited: true });
    expect(await favoritesApi.addCard('c1')).toEqual({ favorited: true });
    await favoritesApi.removeCard('c1');

    expect(http.get.mock.calls).toEqual([['/me/favorites/cards/c1']]);
    expect(http.put.mock.calls).toEqual([['/me/favorites/cards/c1', {}]]);
    expect(http.delete.mock.calls).toEqual([['/me/favorites/cards/c1']]);
  });

  it('CA13: lista a página pedida com a busca, de 20 em 20, e não manda q vazio', async () => {
    http.getPage.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
    });

    await favoritesApi.listCards('messi', 1);
    await favoritesApi.listCards('', 2);

    expect(http.getPage.mock.calls).toEqual([
      ['/me/favorites/cards', { q: 'messi', page: 1, pageSize: 20 }],
      ['/me/favorites/cards', { q: undefined, page: 2, pageSize: 20 }],
    ]);
  });

  it('CA12: busca o resumo dos favoritos', async () => {
    http.get.mockResolvedValue({ cards: 3, albums: 0, groups: 0, total: 3 });

    expect(await favoritesApi.summary()).toEqual({ cards: 3, albums: 0, groups: 0, total: 3 });
    expect(http.get.mock.calls).toEqual([['/me/favorites/summary']]);
  });
});
