import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { homeApi, RECENT_LISTINGS_LIMIT } from './home.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), getPage: vi.fn() } }));

describe('homeApi', () => {
  it('CA2: busca as mais procuradas na rota pública', async () => {
    vi.mocked(api).get.mockResolvedValue([]);

    await homeApi.mostWanted();

    expect(vi.mocked(api).get.mock.calls[0]).toEqual(['/listings/most-wanted']);
  });

  it('R6: busca os 8 anúncios mais recentes e devolve só a lista', async () => {
    vi.mocked(api).getPage.mockResolvedValue({
      data: [{ id: 'l1' }],
      meta: { page: 1, pageSize: 8, total: 1, totalPages: 1 },
    });

    await expect(homeApi.recentListings()).resolves.toEqual([{ id: 'l1' }]);
    expect(vi.mocked(api).getPage.mock.calls[0]).toEqual([
      '/listings',
      { sort: '-createdAt', pageSize: RECENT_LISTINGS_LIMIT },
    ]);
  });
});
