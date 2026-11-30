import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { favoritesApi } from './favorites.api';
import type { FavoriteCardsPage, FavoriteState } from './favorites.types';

export const favoritesKeys = {
  all: ['favorites'] as const,
  card: (cardId: string) => [...favoritesKeys.all, 'card', cardId] as const,
  cardLists: () => [...favoritesKeys.all, 'cards'] as const,
  cardList: (q: string) => [...favoritesKeys.cardLists(), { q }] as const,
  summary: () => [...favoritesKeys.all, 'summary'] as const,
};

export function useCardFavorite(cardId: string, enabled: boolean) {
  return useQuery({
    queryKey: favoritesKeys.card(cardId),
    queryFn: () => favoritesApi.cardStatus(cardId),
    enabled,
  });
}

function useSyncFavorite() {
  const queryClient = useQueryClient();
  return (cardId: string, state: FavoriteState) => {
    queryClient.setQueryData(favoritesKeys.card(cardId), state);
    void queryClient.invalidateQueries({ queryKey: favoritesKeys.cardLists() });
    void queryClient.invalidateQueries({ queryKey: favoritesKeys.summary() });
  };
}

export function useToggleCardFavorite(cardId: string) {
  const sync = useSyncFavorite();
  return useMutation({
    mutationFn: async (favorited: boolean): Promise<FavoriteState> => {
      if (favorited) return favoritesApi.addCard(cardId);
      await favoritesApi.removeCard(cardId);
      return { favorited: false };
    },
    onSuccess: (state) => sync(cardId, state),
  });
}

export function useRemoveFavoriteCard() {
  const sync = useSyncFavorite();
  return useMutation({
    mutationFn: (cardId: string) => favoritesApi.removeCard(cardId),
    onSuccess: (_result, cardId) => sync(cardId, { favorited: false }),
  });
}

const nextPage = ({ meta }: FavoriteCardsPage) =>
  meta.page < meta.totalPages ? meta.page + 1 : undefined;

export function useFavoriteCards(q: string) {
  return useInfiniteQuery({
    queryKey: favoritesKeys.cardList(q),
    queryFn: ({ pageParam }) => favoritesApi.listCards(q, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    placeholderData: keepPreviousData,
  });
}

export function useFavoritesSummary() {
  return useQuery({ queryKey: favoritesKeys.summary(), queryFn: favoritesApi.summary });
}
