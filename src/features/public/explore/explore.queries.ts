import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { exploreApi } from './explore.api';
import { MIN_SEARCH_LENGTH } from './explore.search-params';
import type { ExploreFilters } from './explore.types';

export const exploreKeys = {
  all: ['explore'] as const,
  listings: (filters: ExploreFilters) => [...exploreKeys.all, 'listings', filters] as const,
  categories: () => [...exploreKeys.all, 'categories'] as const,
  conditions: () => [...exploreKeys.all, 'conditions'] as const,
  sellers: (q: string) => [...exploreKeys.all, 'sellers', q] as const,
};

export function useExploreListings(filters: ExploreFilters) {
  return useInfiniteQuery({
    queryKey: exploreKeys.listings(filters),
    queryFn: ({ pageParam }) => exploreApi.listings(filters, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });
}

export function useDefaultCategories() {
  return useQuery({ queryKey: exploreKeys.categories(), queryFn: exploreApi.defaultCategories });
}

export function useCardConditions() {
  return useQuery({ queryKey: exploreKeys.conditions(), queryFn: exploreApi.cardConditions });
}

export function useSellerSearch(q: string) {
  const term = q.trim();
  return useQuery({
    queryKey: exploreKeys.sellers(term),
    queryFn: () => exploreApi.sellers(term),
    enabled: term.length >= MIN_SEARCH_LENGTH,
    placeholderData: keepPreviousData,
  });
}
