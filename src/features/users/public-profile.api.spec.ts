import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { publicProfileApi, SELLER_LISTINGS_PAGE_SIZE } from './public-profile.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), getPage: vi.fn() } }));

describe('publicProfileApi', () => {
  it('R7: busca o perfil público pelo id do usuário', () => {
    void publicProfileApi.get('user-1');
    expect(vi.mocked(api).get.mock.calls[0]).toEqual(['/profiles/user-1']);
  });

  it('R8: busca os anúncios ativos do vendedor pela listagem pública com sellerId', () => {
    void publicProfileApi.listings('user-1');
    expect(vi.mocked(api).getPage.mock.calls[0]).toEqual([
      '/listings',
      { sellerId: 'user-1', page: 1, pageSize: SELLER_LISTINGS_PAGE_SIZE },
    ]);
  });
});
