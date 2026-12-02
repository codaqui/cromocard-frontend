import { describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';

import { collectionApi } from './collection.api';

vi.mock('@/lib/http', () => ({
  api: { get: vi.fn(), getPage: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

function callsOf(method: keyof typeof api) {
  return vi.mocked(api)[method].mock.calls;
}

describe('collectionApi', () => {
  it('getSummary busca o resumo da coleção do cliente', () => {
    void collectionApi.getSummary();
    expect(callsOf('get')[0]).toEqual(['/collections/me/summary']);
  });

  it('listCards busca a página de cartas com a aba, a busca e a categoria', () => {
    const params = {
      page: 2,
      pageSize: 8,
      status: 'MISSING' as const,
      q: 'pika',
      categoryId: 'c1',
    };
    void collectionApi.listCards(params);
    expect(callsOf('getPage')[0]).toEqual(['/collections/me/cards', params]);
  });

  it('CCD008 R12: listMyAlbums busca os álbuns da coleção na ordem pedida', () => {
    void collectionApi.listMyAlbums('progress');
    expect(callsOf('get').at(-1)).toEqual(['/collections/me/albums', { sort: 'progress' }]);
  });

  it('CCD011 R4: removeAlbum remove o álbum da coleção do cliente', () => {
    void collectionApi.removeAlbum('a1');
    expect(callsOf('delete').at(-1)).toEqual(['/collections/me/albums/a1']);
  });

  it('CCD051: consulta a privacidade da coleção', () => {
    void collectionApi.getPrivacy();
    expect(callsOf('get').at(-1)).toEqual(['/collections/me/privacy']);
  });

  it('CCD051: grava a privacidade da coleção', () => {
    void collectionApi.updatePrivacy({ isPublic: false });
    expect(callsOf('patch').at(-1)).toEqual(['/collections/me/privacy', { isPublic: false }]);
  });
});
