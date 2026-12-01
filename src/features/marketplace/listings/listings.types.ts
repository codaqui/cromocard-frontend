import type { PaginationMeta } from '@/types/api';
import type { SellerSummary } from '../seller.types';

export interface CardOption {
  id: string;
  name: string;
  number: string | null;
  frontImageUrl: string | null;
  album: { id: string; title: string } | null;
  category: { id: string; name: string } | null;
}

export interface CardCondition {
  id: string;
  name: string;
  sortOrder: number;
}

export interface ConditionOptions {
  items: CardCondition[];
  status: 'loading' | 'error' | 'ready';
  retry: () => void;
}

export interface ListingEligibility {
  canCreate: boolean;
  stripeAccountReady: boolean;
  hasPrimaryAddress: boolean;
}

export interface CreatedListing {
  id: string;
  status: 'ACTIVE' | 'PAUSED' | 'CLOSED';
  price: string;
  platformFee: string;
  netAmount: string;
  availableQuantity: number;
  description: string | null;
  card: { id: string; name: string };
  condition: { id: string; name: string } | null;
  photos: { url: string; sortOrder: number }[];
}

export interface StoredListingPhoto {
  key: string;
  url: string;
}

export interface ListingSummary {
  id: string;
  price: string;
  condition: { name: string } | null;
  seller: SellerSummary;
}

export interface CardListingsParams {
  page: number;
  pageSize: number;
  excludeListingId?: string;
}

export type SellerListingTab = 'ACTIVE' | 'PAUSED' | 'SOLD_OUT';
export type SellerListingsTabId = SellerListingTab | 'ALL';
export type SellerListingSort = '-createdAt' | 'price' | '-price';

export interface SellerListing {
  id: string;
  status: 'ACTIVE' | 'PAUSED';
  soldOut: boolean;
  price: string;
  availableQuantity: number;
  createdAt: string;
  card: {
    id: string;
    name: string;
    frontImageUrl: string | null;
    album: { title: string } | null;
  };
  condition: { id: string; name: string } | null;
}

export interface SellerListingActionHandlers {
  onEdit: (listing: SellerListing) => void;
  onRestock: (listing: SellerListing) => void;
  onPause: (listing: SellerListing) => void;
  onReactivate: (listing: SellerListing) => void;
  onDelete: (listing: SellerListing) => void;
}

export interface SellerListingDetail extends SellerListing {
  description: string | null;
  platformFee: string;
  netAmount: string;
  updatedAt: string;
  photos: { url: string; sortOrder: number }[];
}

export interface SellerListingCounts {
  active: number;
  paused: number;
  soldOut: number;
  activeThisWeek: number;
}

export interface SellerListingsMeta extends PaginationMeta {
  counts: SellerListingCounts;
}

export interface SellerListingsParams {
  status?: SellerListingTab;
  q?: string;
  sort: SellerListingSort;
  page: number;
  pageSize: number;
}
