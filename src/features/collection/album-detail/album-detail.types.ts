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
  /** Cópias além da primeira das repetidas: o "REPETIDAS <n> a mais" do cabeçalho (CCD019 R10). */
  extraCopies: number;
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
  /** Valor estimado do álbum em reais (`"12785.00"`), pela regra da CCD007 (CCD019 L10). */
  estimatedValue: string;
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

export type CardHolding = Pick<AlbumCard, 'status' | 'quantity'>;

/** Resposta do `PATCH /collections/me/cards/:cardId` (CCD014): a carta e o álbum depois da marcação. */
export interface CardMarking {
  card: CardHolding & { cardId: string };
  album: { albumId: string; progressPercentage: number; counts: AlbumCardCounts };
}

/** O que cada carta do detalhe faz; a CCD017 e a CCD018 acrescentam a quantidade e a lixeira. */
export interface AlbumCardActions {
  mark: (card: AlbumCard, status: CollectionCardStatus) => void;
  setQuantity: (card: AlbumCard, quantity: number) => void;
  decrement: (card: AlbumCard) => void;
  askRemove: (card: AlbumCard) => void;
  isSaving: (cardId: string) => boolean;
}

export type CardsLayout = 'grid' | 'list';

/** A resposta do reset do álbum (CCD035): as marcações excluídas e as contagens das abas já zeradas. */
export interface AlbumReset {
  albumId: string;
  resetCards: number;
  counts: AlbumCardCounts;
}
