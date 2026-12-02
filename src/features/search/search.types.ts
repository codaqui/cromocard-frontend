import type { PublicListing } from '@/types/public-listing';

export const SEARCH_TABS = ['tudo', 'cartas', 'usuarios', 'grupos', 'albuns'] as const;

export type SearchTab = (typeof SEARCH_TABS)[number];

export type GroupTab = Extract<SearchTab, 'usuarios' | 'grupos' | 'albuns'>;

export interface Named {
  id: string;
  name: string;
}

export interface UserResult {
  id: string;
  username: string | null;
  avatarUrl: string | null;
  salesCount: number | null;
}

export interface GroupResult {
  id: string;
  name: string;
  membersCount: number;
  accessType: 'OPEN' | 'CLOSED';
}

export interface AlbumResult {
  id: string;
  title: string;
  category: Named | null;
  totalCards: number;
}

export interface SearchCounts {
  cards: number;
  users: number;
  groups: number;
  albums: number;
}

export interface SearchSummary {
  listings: PublicListing[];
  users: UserResult[];
  groups: GroupResult[];
  albums: AlbumResult[];
  counts: SearchCounts;
}

export interface GroupResults {
  usuarios: UserResult;
  grupos: GroupResult;
  albuns: AlbumResult;
}

export interface CatalogCard {
  id: string;
  name: string;
  number: string | null;
  frontImageUrl: string | null;
  album: { id: string; title: string } | null;
  rarity: Named | null;
}

export interface CatalogFilters {
  q?: string;
  albumId?: string;
  categoryId?: string;
  rarityId?: string;
  languageId?: string;
}

export interface FilterOption {
  value: string;
  label: string;
}
