import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { exploreApi } from './explore.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), getPage: vi.fn() } }));

describe('exploreApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('CA1: pede os anúncios com os filtros, de 8 em 8', async () => {
    await exploreApi.listings({ categoryId: 'c1', sort: 'price' }, 2);

    expect(vi.mocked(api).getPage.mock.calls[0]).toEqual([
      '/listings',
      {
        categoryId: 'c1',
        sort: 'price',
        page: 2,
        pageSize: 8,
      },
    ]);
  });

  it('R7, R8: busca as categorias padrão e as condições', async () => {
    await exploreApi.defaultCategories();
    await exploreApi.cardConditions();

    expect(vi.mocked(api).get.mock.calls).toEqual([['/categories/default'], ['/card-conditions']]);
  });

  it('CA1: filtra pelo vendedor sem mandar o nome dele à API', async () => {
    await exploreApi.listings(
      { sellerId: '0190a000-0000-7000-8000-000000000001', sellerName: 'tiago', sort: '-createdAt' },
      1,
    );

    expect(vi.mocked(api).getPage.mock.calls[0]?.[1]).toEqual({
      sellerId: '0190a000-0000-7000-8000-000000000001',
      sort: '-createdAt',
      page: 1,
      pageSize: 8,
    });
  });

  it('R3: busca os vendedores pelo termo, de 8 em 8', async () => {
    await exploreApi.sellers('tiago');

    expect(vi.mocked(api).getPage.mock.calls[0]).toEqual(['/sellers', { q: 'tiago', pageSize: 8 }]);
  });
});
