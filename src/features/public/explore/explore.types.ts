export type ExploreSort = '-createdAt' | 'price' | '-price';

export interface ExploreFilters {
  q?: string;
  categoryId?: string;
  conditionId?: string;
  minPrice?: string;
  maxPrice?: string;
  sellerId?: string;
  sellerName?: string;
  sort: ExploreSort;
}

export interface PublicSeller {
  id: string;
  username: string | null;
  avatarUrl: string | null;
  location: { city: string; state: string } | null;
  activeListingsCount: number;
}

export interface FilterOption {
  id: string;
  name: string;
}
