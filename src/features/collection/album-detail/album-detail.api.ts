import { api } from '@/lib/http';

import type { AlbumCard, CardStatusTab, CollectionAlbum } from './album-detail.types';

export const ALBUM_CARDS_PAGE_SIZE = 24;

const statusParamOf = (tab: CardStatusTab) => (tab === 'ALL' ? undefined : tab);

export const albumDetailApi = {
  get: (albumId: string) => api.get<CollectionAlbum>(`/collections/me/albums/${albumId}`),
  cards: (albumId: string, tab: CardStatusTab, page: number) =>
    api.getPage<AlbumCard>(`/collections/me/albums/${albumId}/cards`, {
      status: statusParamOf(tab),
      page,
      pageSize: ALBUM_CARDS_PAGE_SIZE,
    }),
};
