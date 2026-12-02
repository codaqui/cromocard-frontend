import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { sharingApi } from './sharing.api';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), getPage: vi.fn(), post: vi.fn() },
}));

const callsOf = (method: keyof typeof api) => vi.mocked(api)[method].mock.calls;

describe('sharingApi', () => {
  it('R8: lê o estado da coleção pública, o link e o nome de usuário', () => {
    void sharingApi.getSharing();

    expect(callsOf('get').at(-1)).toEqual(['/collections/me/sharing']);
  });

  it('CA1: grava o link da coleção', () => {
    void sharingApi.generateShareLink();

    expect(callsOf('post').at(-1)).toEqual(['/collections/me/share-link']);
  });

  it('R9: lê a coleção pública e as cartas de um álbum pelo nome de usuário', () => {
    void sharingApi.getSharedCollection('ana.colecionadora');
    void sharingApi.listSharedAlbumCards('ana.colecionadora', 'album-1', { page: 2, pageSize: 24 });

    expect(callsOf('get').at(-1)).toEqual(['/collections/shared/ana.colecionadora']);
    expect(callsOf('getPage').at(-1)).toEqual([
      '/collections/shared/ana.colecionadora/albums/album-1/cards',
      { page: 2, pageSize: 24 },
    ]);
  });
});
