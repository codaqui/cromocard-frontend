import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { publicAlbumApi } from './public-album.api';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn(), getPage: vi.fn() } }));

describe('publicAlbumApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('pede o álbum e as cartas dele de 8 em 8, com a busca', () => {
    void publicAlbumApi.get('a1');
    void publicAlbumApi.cards('a1', 'chari', 2);

    expect(vi.mocked(api).get.mock.calls).toEqual([['/albums/a1']]);
    expect(vi.mocked(api).getPage.mock.calls).toEqual([
      ['/albums/a1/cards', { q: 'chari', page: 2, pageSize: 8 }],
    ]);
  });
});
