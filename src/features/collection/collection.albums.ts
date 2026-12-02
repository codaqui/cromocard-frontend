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

export function isNearlyComplete({
  progressPercentage,
}: Pick<CollectionAlbum, 'progressPercentage'>) {
  const percent = Math.floor(progressPercentage);
  return percent >= NEARLY_COMPLETE_FROM && percent < 100;
}

export function hasFewMissing({ missingCards }: Pick<CollectionAlbum, 'missingCards'>) {
  return missingCards > 0 && missingCards <= FEW_MISSING_UP_TO;
}
