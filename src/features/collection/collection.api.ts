import { api } from '@/lib/http';

import type {
  AlbumsSort,
  CollectionAlbum,
  CollectionCardItem,
  CollectionCardsMeta,
  CollectionCardsParams,
  CollectionSummary,
} from './collection.types';

export const collectionApi = {
  getSummary: () => api.get<CollectionSummary>('/collections/me/summary'),
  listCards: (params: CollectionCardsParams) =>
    api.getPage<CollectionCardItem, CollectionCardsMeta>('/collections/me/cards', params),
  listMyAlbums: (sort: AlbumsSort) =>
    api.get<CollectionAlbum[]>('/collections/me/albums', { sort }),
  removeAlbum: (albumId: string) => api.delete(`/collections/me/albums/${albumId}`),
};
