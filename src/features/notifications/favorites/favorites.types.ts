import type { PaginatedResponse } from '@/types/api';

export interface FavoriteState {
  favorited: boolean;
}

export interface FavoriteCard {
  id: string;
  favoritedAt: string;
  card: {
    id: string;
    name: string;
    number: string | null;
    frontImageUrl: string | null;
    album: { id: string; title: string } | null;
  };
  lowestListingPrice: string | null;
}

export type FavoriteCardsPage = PaginatedResponse<FavoriteCard>;

export interface FavoritesSummary {
  cards: number;
  albums: number;
  groups: number;
  total: number;
}

export interface FavoriteNotice {
  message: string;
  tone: 'success' | 'warning' | 'danger';
}
