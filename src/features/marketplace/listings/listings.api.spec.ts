import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { listingsApi } from './listings.api';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), getPage: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const input = {
  cardId: 'card-1',
  conditionId: 'condition-1',
  price: '1850.00',
  availableQuantity: 1,
  description: undefined,
  photoUrls: [],
};

const calls = (method: 'get' | 'getPage' | 'post' | 'patch' | 'delete') =>
  vi.mocked(api)[method].mock.calls;

describe('listingsApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('consulta a elegibilidade e cria o anúncio do vendedor logado', () => {
    void listingsApi.getEligibility();
    void listingsApi.create(input);

    expect(calls('get')).toContainEqual(['/me/listings/eligibility']);
    expect(calls('post')).toContainEqual(['/me/listings', input]);
  });

  it('busca as cartas do catálogo e as condições', () => {
    void listingsApi.searchCards('char');
    void listingsApi.listConditions();

    expect(calls('getPage')).toContainEqual(['/cards', { q: 'char', pageSize: 10 }]);
    expect(calls('get')).toContainEqual(['/card-conditions']);
  });

  it('envia a foto para a pasta listings', () => {
    const file = new File(['x'], 'frente.png', { type: 'image/png' });

    void listingsApi.uploadPhoto(file);

    const [path, form] = calls('post')[0] ?? [];
    expect(path).toBe('/uploads');
    expect((form as FormData).get('folder')).toBe('listings');
    expect((form as FormData).get('file')).toBe(file);
  });

  it('pede os anúncios da carta pelo menor preço, com a página', async () => {
    const page = { data: [], meta: { page: 2, pageSize: 20, total: 0, totalPages: 0 } };
    vi.mocked(api).getPage.mockResolvedValue(page);

    await expect(listingsApi.listByCard('c1', { page: 2, pageSize: 20 })).resolves.toBe(page);
    expect(vi.mocked(api).getPage.mock.calls[0]).toEqual([
      '/cards/c1/listings',
      {
        page: 2,
        pageSize: 20,
        sort: 'price',
      },
    ]);
  });

  it('pede os anúncios do vendedor com a aba, a busca, a ordenação e a página', () => {
    const params = {
      status: 'ACTIVE' as const,
      q: 'chari',
      sort: 'price' as const,
      page: 2,
      pageSize: 20,
    };

    void listingsApi.listMine(params);

    expect(calls('getPage')).toContainEqual(['/me/listings', params]);
  });

  it('lê, edita, exclui, pausa e reativa o anúncio do vendedor', () => {
    const update = {
      conditionId: 'condition-1',
      price: '1790.00',
      availableQuantity: 2,
      photoUrls: [],
    };

    void listingsApi.getMine('l1');
    void listingsApi.update('l1', { ...update, description: undefined });
    void listingsApi.remove('l1');
    void listingsApi.pause('l1');
    void listingsApi.reactivate('l1');

    expect(calls('get')).toContainEqual(['/me/listings/l1']);
    expect(calls('patch')).toContainEqual([
      '/me/listings/l1',
      { ...update, description: undefined },
    ]);
    expect(calls('delete')).toContainEqual(['/me/listings/l1']);
    expect(calls('post')).toContainEqual(['/me/listings/l1/pause']);
    expect(calls('post')).toContainEqual(['/me/listings/l1/reactivate']);
  });
});
