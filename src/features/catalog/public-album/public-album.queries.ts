import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { publicAlbumApi } from './public-album.api';

export const publicAlbumKeys = {
  all: ['public-album'] as const,
  detail: (id: string) => [...publicAlbumKeys.all, id] as const,
  cards: (id: string, q?: string) => [...publicAlbumKeys.all, id, 'cards', q ?? ''] as const,
};

export function usePublicAlbum(id: string) {
  return useQuery({ queryKey: publicAlbumKeys.detail(id), queryFn: () => publicAlbumApi.get(id) });
}

export function useAlbumCards(id: string, q?: string) {
  return useInfiniteQuery({
    queryKey: publicAlbumKeys.cards(id, q),
    queryFn: ({ pageParam }) => publicAlbumApi.cards(id, q, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });
}
