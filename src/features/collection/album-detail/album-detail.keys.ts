import type { CardStatusTab } from './album-detail.types';

export const albumDetailKeys = {
  all: ['collection-album'] as const,
  detail: (albumId: string) => [...albumDetailKeys.all, albumId] as const,
  cardLists: (albumId: string) => [...albumDetailKeys.detail(albumId), 'cards'] as const,
  cards: (albumId: string, tab: CardStatusTab) =>
    [...albumDetailKeys.cardLists(albumId), tab] as const,
  marking: (albumId: string) => [...albumDetailKeys.detail(albumId), 'marking'] as const,
};
