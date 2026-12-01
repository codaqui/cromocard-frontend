import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { albumDetailApi } from './album-detail.api';
import type { AlbumCardsPage, CardStatusTab } from './album-detail.types';

export const albumDetailKeys = {
  all: ['collection-album'] as const,
  detail: (albumId: string) => [...albumDetailKeys.all, albumId] as const,
  cards: (albumId: string, tab: CardStatusTab) =>
    [...albumDetailKeys.all, albumId, 'cards', tab] as const,
};

const nextPageOf = ({ meta }: AlbumCardsPage) =>
  meta.page < meta.totalPages ? meta.page + 1 : undefined;

export function useCollectionAlbum(albumId: string) {
  return useQuery({
    queryKey: albumDetailKeys.detail(albumId),
    queryFn: () => albumDetailApi.get(albumId),
  });
}

export function useAlbumCards(albumId: string, tab: CardStatusTab) {
  return useInfiniteQuery({
    queryKey: albumDetailKeys.cards(albumId, tab),
    queryFn: ({ pageParam }) => albumDetailApi.cards(albumId, tab, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPageOf,
    placeholderData: keepPreviousData,
  });
}
