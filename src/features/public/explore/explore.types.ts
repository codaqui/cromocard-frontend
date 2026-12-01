export type ExploreSort = '-createdAt' | 'price' | '-price';

export interface ExploreFilters {
  q?: string;
  categoryId?: string;
  conditionId?: string;
  minPrice?: string;
  maxPrice?: string;
  sort: ExploreSort;
}

export interface FilterOption {
  id: string;
  name: string;
}
