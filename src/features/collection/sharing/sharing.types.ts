import type { PaginationParams } from '@/types/api';

import type { CollectionCardStatus } from '../collection.types';

export interface CollectionSharing {
  isPublic: boolean;
  shareLink: string | null;
  username: string | null;
}

export interface SharedAlbum {
  albumId: string;
  title: string;
  coverUrl: string | null;
  totalCards: number;
  ownedCards: number;
  progressPercentage: number;
}

export interface SharedCollection {
  owner: { id: string; username: string };
  isPublic: boolean;
  albums: SharedAlbum[];
}

export interface SharedCard {
  cardId: string;
  name: string;
  frontImageUrl: string | null;
  status: CollectionCardStatus;
  quantity: number;
}

export const SHARED_CARDS_PAGE_SIZE = 24;

export type SharedCardsParams = Required<PaginationParams>;

export const SHARE_NETWORKS = ['whatsapp', 'x', 'facebook'] as const;

export type ShareNetwork = (typeof SHARE_NETWORKS)[number];
