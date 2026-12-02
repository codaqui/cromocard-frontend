import type { AlbumCardsFilter } from './album-detail.types';

export const albumDetailKeys = {
  all: ['collection-album'] as const,
  detail: (albumId: string) => [...albumDetailKeys.all, albumId] as const,
  cardLists: (albumId: string) => [...albumDetailKeys.detail(albumId), 'cards'] as const,
  cards: (albumId: string, { tab, categoryId }: AlbumCardsFilter) =>
    [...albumDetailKeys.cardLists(albumId), tab, categoryId ?? 'all'] as const,
  marking: (albumId: string) => [...albumDetailKeys.detail(albumId), 'marking'] as const,
  categories: (albumId: string) => [...albumDetailKeys.detail(albumId), 'categories'] as const,
};
