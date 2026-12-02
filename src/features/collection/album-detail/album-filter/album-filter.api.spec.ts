import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { albumFilterApi } from './album-filter.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn() } }));

describe('albumFilterApi', () => {
  it('R7: busca as seleções do álbum da coleção', () => {
    void albumFilterApi.categories('copa');

    expect(vi.mocked(api).get.mock.calls[0]).toEqual([
      '/collections/me/categories',
      { albumId: 'copa' },
    ]);
  });
});
