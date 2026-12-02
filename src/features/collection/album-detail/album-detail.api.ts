import { api } from '@/lib/http';

import type {
  AlbumCard,
  AlbumCardsFilter,
  CardStatusTab,
  CollectionAlbum,
} from './album-detail.types';

export const ALBUM_CARDS_PAGE_SIZE = 24;

const statusParamOf = (tab: CardStatusTab) => (tab === 'ALL' ? undefined : tab);

export const albumDetailApi = {
  get: (albumId: string) => api.get<CollectionAlbum>(`/collections/me/albums/${albumId}`),
  cards: (albumId: string, { tab, categoryId }: AlbumCardsFilter, page: number) =>
    api.getPage<AlbumCard>(`/collections/me/albums/${albumId}/cards`, {
      status: statusParamOf(tab),
      categoryId,
      page,
      pageSize: ALBUM_CARDS_PAGE_SIZE,
    }),
};
