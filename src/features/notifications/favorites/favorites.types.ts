import type { ToastAction } from '@/components/Toast/Toast';
import type { PaginatedResponse } from '@/types/api';

export type FavoriteTarget = 'cards' | 'albums' | 'groups';

export interface FavoriteState {
  favorited: boolean;
}

export interface FavoriteChange {
  id: string;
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

export interface FavoriteAlbumProgress {
  ownedCards: number;
  totalCards: number;
  percentage: number;
}

export interface FavoriteAlbum {
  id: string;
  favoritedAt: string;
  album: {
    id: string;
    title: string;
    publisher: string | null;
    totalCards: number;
    coverUrl: string | null;
  };
  progress: FavoriteAlbumProgress | null;
}

export interface FavoriteGroup {
  id: string;
  favoritedAt: string;
  group: { id: string; name: string; memberCount: number };
  muted: boolean;
}

export interface FavoriteItems {
  cards: FavoriteCard;
  albums: FavoriteAlbum;
  groups: FavoriteGroup;
}

export type FavoritesListPage<T extends FavoriteTarget> = PaginatedResponse<FavoriteItems[T]>;

export interface FavoritesSummary {
  cards: number;
  albums: number;
  groups: number;
  total: number;
}

export interface FavoriteNotice {
  message: string;
  tone: 'success' | 'warning' | 'danger';
  action?: ToastAction;
}
