import type { PaginatedResponse } from '@/types/api';

export type CollectionCardStatus = 'OWNED' | 'MISSING' | 'DUPLICATE';

export type CardStatusTab = 'ALL' | CollectionCardStatus;

export interface CardElements {
  q?: string;
  number?: string;
  rarityId?: string;
  languageId?: string;
}

export type CardElementKey = keyof CardElements;

export interface AlbumCardsFilter extends CardElements {
  tab: CardStatusTab;
  categoryId?: string;
}

export interface AlbumCardCounts {
  all: number;
  owned: number;
  missing: number;
  duplicateCards: number;
}

export interface CollectionAlbumOption {
  albumId: string;
  title: string;
}

export interface CollectionAlbum {
  albumId: string;
  title: string;
  publisher: string | null;
  coverUrl: string | null;
  totalCards: number;
  category: { id: string; name: string } | null;
  counts: AlbumCardCounts;
  collectionAlbums: CollectionAlbumOption[];
}

export interface AlbumCard {
  cardId: string;
  number: string | null;
  name: string;
  description: string | null;
  variant: string | null;
  frontImageUrl: string | null;
  status: CollectionCardStatus;
  quantity: number;
  averagePrice: string | null;
}

export type AlbumCardsPage = PaginatedResponse<AlbumCard>;

export type CardsLayout = 'grid' | 'list';
