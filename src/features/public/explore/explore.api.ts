import { api } from '@/lib/http';
import type { PublicListing } from '@/types/public-listing';

import type { ExploreFilters, FilterOption, PublicSeller } from './explore.types';

export const EXPLORE_PAGE_SIZE = 8;
export const SELLER_SEARCH_PAGE_SIZE = 8;

export const exploreApi = {
  listings: ({ sellerName: _sellerName, ...filters }: ExploreFilters, page: number) =>
    api.getPage<PublicListing>('/listings', { ...filters, page, pageSize: EXPLORE_PAGE_SIZE }),
  sellers: (q: string) =>
    api.getPage<PublicSeller>('/sellers', { q, pageSize: SELLER_SEARCH_PAGE_SIZE }),
  defaultCategories: () => api.get<FilterOption[]>('/categories/default'),
  cardConditions: () => api.get<FilterOption[]>('/card-conditions'),
};
