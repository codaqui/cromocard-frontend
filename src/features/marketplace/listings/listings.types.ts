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

export const MAX_LISTING_PHOTOS = 4;
export const INITIAL_PHOTO_SLOTS = 2;

export interface ListingSummary {
  id: string;
  price: string;
  condition: { name: string } | null;
  seller: { id: string; username: string | null };
}

export interface CardListingsParams {
  page: number;
  pageSize: number;
}
