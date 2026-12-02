import { useFavoriteList } from '../favorites.queries';
import type { FavoriteGroup } from '../favorites.types';
import { useFavoriteRemoval } from './useFavoriteRemoval';
import { useFavoritesTab } from './useFavoritesTab';

export function useFavoriteGroupsPage() {
  const tab = useFavoritesTab();
  const list = useFavoriteList('groups', tab.term);
  const { remove, removingId } = useFavoriteRemoval('groups', tab.setNotice);
  return { ...tab, list, remove: ({ group }: FavoriteGroup) => remove(group.id), removingId };
}
