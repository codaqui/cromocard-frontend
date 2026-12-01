import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import type { PaginationMeta } from '@/types/api';

import { searchApi } from './search.api';
import { isSearchTerm } from './search.search-params';
import type { CatalogFilters, FilterOption, GroupTab, Named } from './search.types';

export const searchKeys = {
  all: ['search'] as const,
  summary: (q: string) => [...searchKeys.all, 'summary', q] as const,
  group: (tab: GroupTab, q: string) => [...searchKeys.all, tab, q] as const,
  cards: (filters: CatalogFilters) => [...searchKeys.all, 'cartas', filters] as const,
  options: (kind: string) => [...searchKeys.all, 'options', kind] as const,
};

const nextPage = ({ meta }: { meta: PaginationMeta }) =>
  meta.page < meta.totalPages ? meta.page + 1 : undefined;

export function useSearchSummary(q: string) {
  return useQuery({
    queryKey: searchKeys.summary(q),
    queryFn: () => searchApi.summary(q),
    enabled: isSearchTerm(q),
  });
}

export function useSearchGroup<T extends GroupTab>(tab: T, q: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: searchKeys.group(tab, q),
    queryFn: ({ pageParam }) => searchApi.group(tab, q, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: enabled && isSearchTerm(q),
  });
}

export function useCatalogCards(filters: CatalogFilters) {
  return useInfiniteQuery({
    queryKey: searchKeys.cards(filters),
    queryFn: ({ pageParam }) => searchApi.cards(filters, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    placeholderData: keepPreviousData,
  });
}

const toOptions = (items: Named[]): FilterOption[] =>
  items.map(({ id, name }) => ({ value: id, label: name }));

function useOptions(kind: string, load: () => Promise<FilterOption[]>) {
  return (
    useQuery({ queryKey: searchKeys.options(kind), queryFn: load, staleTime: Infinity }).data ?? []
  );
}

export function useCatalogFilterOptions() {
  return {
    albums: useOptions('albums', async () =>
      (await searchApi.albums()).data.map(({ id, title }) => ({ value: id, label: title })),
    ),
    categories: useOptions('categories', async () => toOptions(await searchApi.categories())),
    rarities: useOptions('rarities', async () => toOptions(await searchApi.rarities())),
    languages: useOptions('languages', async () => toOptions(await searchApi.languages())),
  };
}
