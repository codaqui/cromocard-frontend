import { api } from '@/lib/http';

import type {
  AlbumCard,
  AlbumCardsFilter,
  AlbumReset,
  CardMarking,
  CardStatusTab,
  CollectionAlbum,
  CollectionCardStatus,
} from './album-detail.types';

export const ALBUM_CARDS_PAGE_SIZE = 24;

const statusParamOf = (tab: CardStatusTab) => (tab === 'ALL' ? undefined : tab);

export const albumDetailApi = {
  get: (albumId: string) => api.get<CollectionAlbum>(`/collections/me/albums/${albumId}`),
  cards: (albumId: string, { tab, ...filters }: AlbumCardsFilter, page: number) =>
    api.getPage<AlbumCard>(`/collections/me/albums/${albumId}/cards`, {
      status: statusParamOf(tab),
      ...filters,
      page,
      pageSize: ALBUM_CARDS_PAGE_SIZE,
    }),
  mark: (cardId: string, status: CollectionCardStatus) =>
    api.patch<CardMarking>(`/collections/me/cards/${cardId}`, { status }),
  reset: (albumId: string) => api.post<AlbumReset>(`/collections/me/albums/${albumId}/reset`),
  setQuantity: (cardId: string, quantity: number) =>
    api.patch<CardMarking>(`/collections/me/cards/${cardId}`, { quantity }),
  decrement: (cardId: string) => api.post<CardMarking>(`/collections/me/cards/${cardId}/decrement`),
  remove: (cardId: string) => api.post<CardMarking>(`/collections/me/cards/${cardId}/remove`),
};
