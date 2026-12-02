import type { PaginationMeta, PaginationParams } from '@/types/api';

export const COLLECTION_CARDS_PAGE_SIZE = 8;

export const COLLECTION_CARD_STATUSES = ['OWNED', 'MISSING', 'DUPLICATE'] as const;

export type CollectionCardStatus = (typeof COLLECTION_CARD_STATUSES)[number];

export interface CardTotals {
  total: number;
  owned: number;
  missing: number;
  extraCopies: number;
}

export interface EstimatedValue {
  amount: string;
  variationPercent: number | null;
}

export interface FeaturedAlbum {
  albumId: string;
  title: string;
  coverUrl: string | null;
  ownedCards: number;
  totalCards: number;
  progressPercentage: number;
}

export interface CollectionSummary {
  collector: { firstName: string; memberSince: string };
  activeAlbums: number;
  averageProgress: number;
  cards: CardTotals;
  ownedLast7Days: number;
  estimatedValue: EstimatedValue;
  featuredAlbum: FeaturedAlbum | null;
}

export const ALBUMS_SORTS = ['recent', 'progress', 'name'] as const;

export type AlbumsSort = (typeof ALBUMS_SORTS)[number];

export interface CollectionAlbum {
  albumId: string;
  title: string;
  coverUrl: string | null;
  publisher: string | null;
  description: string | null;
  year: number | null;
  category: NamedRef | null;
  totalCards: number;
  ownedCards: number;
  missingCards: number;
  extraCopies: number;
  progressPercentage: number;
  estimatedValue: string;
}

export interface NamedRef {
  id: string;
  name: string;
}

export interface CollectionCardItem {
  cardId: string;
  name: string;
  frontImageUrl: string | null;
  album: { id: string; title: string };
  category: NamedRef | null;
  status: CollectionCardStatus;
  quantity: number;
  averagePrice: string | null;
  lowestListingPrice: string | null;
}

export interface CardStatusCounts {
  all: number;
  owned: number;
  missing: number;
  duplicateCards: number;
}

export interface CollectionCardsMeta extends PaginationMeta {
  counts: CardStatusCounts;
  categories: NamedRef[];
}

export interface CollectionCardsParams extends PaginationParams {
  status?: CollectionCardStatus;
  q?: string;
  categoryId?: string;
}

export interface CollectionPrivacy {
  isPublic: boolean;
}
