import { useFavoriteList } from '../favorites.queries';
import type { FavoriteCard } from '../favorites.types';
import { useFavoriteRemoval } from './useFavoriteRemoval';
import { useFavoritesTab } from './useFavoritesTab';

export function useFavoriteCardsPage() {
  const tab = useFavoritesTab();
  const list = useFavoriteList('cards', tab.term);
  const { remove, removingId } = useFavoriteRemoval('cards', tab.setNotice);
  return { ...tab, list, remove: ({ card }: FavoriteCard) => remove(card.id), removingId };
}
