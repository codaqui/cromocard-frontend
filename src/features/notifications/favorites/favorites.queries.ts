import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import type { PaginationMeta } from '@/types/api';

import { favoritesApi } from './favorites.api';
import type { FavoriteChange, FavoriteState, FavoriteTarget } from './favorites.types';

export const favoritesKeys = {
  all: ['favorites'] as const,
  status: (target: FavoriteTarget, id: string) =>
    [...favoritesKeys.all, 'status', target, id] as const,
  lists: (target: FavoriteTarget) => [...favoritesKeys.all, 'list', target] as const,
  list: (target: FavoriteTarget, q: string) => [...favoritesKeys.lists(target), { q }] as const,
  summary: () => [...favoritesKeys.all, 'summary'] as const,
};

export function useFavoriteStatus(target: FavoriteTarget, id: string, enabled: boolean) {
  return useQuery({
    queryKey: favoritesKeys.status(target, id),
    queryFn: () => favoritesApi.status(target, id),
    enabled,
  });
}

async function applyChange(
  target: FavoriteTarget,
  { id, favorited }: FavoriteChange,
): Promise<FavoriteState> {
  if (favorited) return favoritesApi.add(target, id);
  await favoritesApi.remove(target, id);
  return { favorited: false };
}

export function useSetFavorite(target: FavoriteTarget) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: FavoriteChange) => applyChange(target, change),
    onSuccess: (state, { id }) => {
      queryClient.setQueryData(favoritesKeys.status(target, id), state);
      void queryClient.invalidateQueries({ queryKey: favoritesKeys.lists(target) });
      void queryClient.invalidateQueries({ queryKey: favoritesKeys.summary() });
    },
  });
}

const nextPage = ({ meta }: { meta: PaginationMeta }) =>
  meta.page < meta.totalPages ? meta.page + 1 : undefined;

export function useFavoriteList<T extends FavoriteTarget>(target: T, q: string) {
  return useInfiniteQuery({
    queryKey: favoritesKeys.list(target, q),
    queryFn: ({ pageParam }) => favoritesApi.list(target, q, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    placeholderData: keepPreviousData,
  });
}

export function useFavoritesSummary() {
  return useQuery({ queryKey: favoritesKeys.summary(), queryFn: favoritesApi.summary });
}
