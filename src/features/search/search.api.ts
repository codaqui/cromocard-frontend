import { api } from '@/lib/http';

import type {
  CatalogCard,
  CatalogFilters,
  GroupResults,
  GroupTab,
  Named,
  SearchSummary,
} from './search.types';

const PAGE_SIZE = 8;
const ALBUM_OPTIONS_SIZE = 100;

const groupPaths: Record<GroupTab, string> = {
  usuarios: '/search/users',
  grupos: '/search/groups',
  albuns: '/search/albums',
};

export const searchApi = {
  summary: (q: string) => api.get<SearchSummary>('/search', { q }),
  group: <T extends GroupTab>(tab: T, q: string, page: number) =>
    api.getPage<GroupResults[T]>(groupPaths[tab], { q, page, pageSize: PAGE_SIZE }),
  cards: (filters: CatalogFilters, page: number) =>
    api.getPage<CatalogCard>('/search/cards', { ...filters, page, pageSize: PAGE_SIZE }),
  albums: () =>
    api.getPage<{ id: string; title: string }>('/albums', { pageSize: ALBUM_OPTIONS_SIZE }),
  categories: () => api.get<Named[]>('/categories/default'),
  rarities: () => api.get<Named[]>('/rarities'),
  languages: () => api.get<Named[]>('/languages'),
};
