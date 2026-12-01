import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { cardSearchApi } from './card-search.api';

export const MIN_CARD_SEARCH_LENGTH = 2;

export const cardSearchKeys = {
  all: ['card-search'] as const,
  search: (q: string, albumId?: string) => [...cardSearchKeys.all, q, albumId ?? null] as const,
};

export const isSearchable = (q: string) => q.trim().length >= MIN_CARD_SEARCH_LENGTH;

export function useCardSearch(q: string, albumId?: string) {
  const term = q.trim();
  return useQuery({
    queryKey: cardSearchKeys.search(term, albumId),
    queryFn: () => cardSearchApi.search(term, albumId),
    enabled: isSearchable(term),
    placeholderData: keepPreviousData,
  });
}
