import type { PaginationParams } from '@/types/api';

export const CATEGORY_BADGES = ['STANDARD', 'TRENDING'] as const;

export type CategoryBadge = (typeof CATEGORY_BADGES)[number];

export const ALBUM_STATUSES = ['ACTIVE', 'INACTIVE'] as const;

export type AlbumStatus = (typeof ALBUM_STATUSES)[number];

export const CARD_STATUSES = ['ACTIVE', 'DRAFT'] as const;

export type CardStatus = (typeof CARD_STATUSES)[number];

export interface CatalogReference {
  id: string;
  name: string;
}

export interface AlbumReference {
  id: string;
  title: string;
}

export interface CardAlbum extends AlbumReference {
  publisher: string | null;
  year: number | null;
  totalCards: number;
}

export interface Album {
  id: string;
  title: string;
  publisher: string | null;
  year: number | null;
  description: string | null;
  coverUrl: string | null;
  totalCards: number;
  status: AlbumStatus;
  categoryId: string | null;
  category: CatalogReference | null;
  createdAt: string;
  updatedAt: string;
}

export interface Card {
  id: string;
  name: string;
  number: string | null;
  code: string | null;
  variants: string | null;
  description: string | null;
  releaseYear: number | null;
  status: CardStatus;
  frontImageUrl: string | null;
  backImageUrl: string | null;
  albumId: string | null;
  categoryId: string | null;
  rarityId: string | null;
  languageId: string | null;
  album: CardAlbum | null;
  category: CatalogReference | null;
  rarity: CatalogReference | null;
  language: CatalogReference | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string | null;
  badge: CategoryBadge | null;
  cardsCount: number;
  description: string | null;
  parentCategoryId: string | null;
  parentCategory: CatalogReference | null;
  createdAt: string;
  updatedAt: string;
}

interface SearchParams extends PaginationParams {
  q?: string;
}

export interface ListAlbumsParams extends SearchParams {
  categoryId?: string;
  year?: number;
}

export interface ListCardsParams extends SearchParams {
  albumId?: string;
  categoryId?: string;
  rarityId?: string;
  year?: string;
  status?: CardStatus;
}

export interface DefaultCategoryBack {
  id: string;
  name: string;
  backImageUrl: string | null;
}

export interface CardDuplicate {
  id: string;
  name: string;
  number: string | null;
  code: string | null;
  status: CardStatus;
}

export interface CardDuplicatesParams {
  name: string;
  albumId?: string;
  excludeId?: string;
}

export interface CatalogSummary {
  albums: number;
  licensedAlbums: number;
  pendingAlbumRequests: number;
  albumYears: number[];
}

export interface BulkDeleteCardsInput {
  ids: string[];
  reason: string;
}

export interface SkippedCard {
  id: string;
  name: string;
  number: string | null;
}

export interface BulkDeleteCardsResult {
  deleted: string[];
  skipped: SkippedCard[];
}

export type ListCategoriesParams = SearchParams;

/** Aviso de sucesso: o título e a linha de detalhe, como no frame 832-1149. */
export interface CatalogNotice {
  title: string;
  detail?: string;
}

export interface CatalogTabProps {
  pageSize: number;
  notify: (notice: CatalogNotice) => void;
}

export type CatalogItemKind = 'card' | 'album' | 'category';

export interface CatalogItemRef {
  kind: CatalogItemKind;
  id: string;
  name: string;
  /** Rascunho de carta: o modal de exclusão muda os textos (frame 832-5330). */
  isDraft?: boolean;
}

export type UploadFolder = 'cards' | 'albums';

export interface StoredImage {
  key: string;
  url: string;
}

export interface UploadImageVariables {
  folder: UploadFolder;
  file: File;
}

export interface CardImportResult {
  created: number;
}
