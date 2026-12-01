import type { CollectionAlbum } from './collection.types';

export const ALL_CATEGORIES = 'all';
const NEARLY_COMPLETE_FROM = 90;
const FEW_MISSING_UP_TO = 5;

export interface AlbumCategoryTab {
  id: string;
  name: string;
  count: number;
}

function tabOf(tabs: Map<string, AlbumCategoryTab>, { category }: CollectionAlbum) {
  if (!category) return;
  const tab = tabs.get(category.id) ?? { id: category.id, name: category.name, count: 0 };
  tabs.set(category.id, { ...tab, count: tab.count + 1 });
}

export function categoryTabsOf(albums: CollectionAlbum[]): AlbumCategoryTab[] {
  const tabs = new Map<string, AlbumCategoryTab>();
  albums.forEach((album) => tabOf(tabs, album));
  return [...tabs.values()];
}

export function albumsInCategory(albums: CollectionAlbum[], categoryId: string) {
  if (categoryId === ALL_CATEGORIES) return albums;
  return albums.filter(({ category }) => category?.id === categoryId);
}

const YEAR_PATTERN = /^\d{4}$/;

const foldText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

function matcherOf(term: string) {
  const folded = foldText(term);
  const year = YEAR_PATTERN.test(term) ? Number(term) : null;
  return (album: CollectionAlbum) =>
    foldText(album.title).includes(folded) || (year !== null && album.year === year);
}

export function albumsMatching(albums: CollectionAlbum[], text: string) {
  const term = text.trim();
  if (!term) return albums;
  return albums.filter(matcherOf(term));
}

export function isNearlyComplete({
  progressPercentage,
}: Pick<CollectionAlbum, 'progressPercentage'>) {
  const percent = Math.floor(progressPercentage);
  return percent >= NEARLY_COMPLETE_FROM && percent < 100;
}

export function hasFewMissing({ missingCards }: Pick<CollectionAlbum, 'missingCards'>) {
  return missingCards > 0 && missingCards <= FEW_MISSING_UP_TO;
}
