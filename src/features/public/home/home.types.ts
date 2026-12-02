import type { NamedEntity, PublicListing } from '@/types/public-listing';

export interface MostWantedCard {
  card: { id: string; name: string; imageUrl: string | null };
  category: NamedEntity | null;
  salesCount: number;
  fromPrice: string | null;
}

export type RecentListing = PublicListing;
