import { api } from '@/lib/http';
import type { PublicListing } from '@/types/public-listing';

import type { ExploreFilters, FilterOption } from './explore.types';

export const EXPLORE_PAGE_SIZE = 8;

export const exploreApi = {
  listings: (filters: ExploreFilters, page: number) =>
    api.getPage<PublicListing>('/listings', { ...filters, page, pageSize: EXPLORE_PAGE_SIZE }),
  defaultCategories: () => api.get<FilterOption[]>('/categories/default'),
  cardConditions: () => api.get<FilterOption[]>('/card-conditions'),
};
