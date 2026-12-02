import { FavoriteGroupsList } from '../../favorites/components/FavoriteGroupsList/FavoriteGroupsList';
import { FavoritesResults } from '../../favorites/components/FavoritesResults/FavoritesResults';
import { FavoritesShell } from '../../favorites/components/FavoritesShell/FavoritesShell';
import { useFavoriteGroupsPage } from '../../favorites/hooks/useFavoriteGroupsPage';

export function FavoriteGroupsPage() {
  const page = useFavoriteGroupsPage();
  return (
    <FavoritesShell active="groups" tab={page}>
      <FavoritesResults list={page.list}>
        {(favorites) => (
          <FavoriteGroupsList
            favorites={favorites}
            isSearching={page.isSearching}
            removingId={page.removingId}
            onRemove={page.remove}
          />
        )}
      </FavoritesResults>
    </FavoritesShell>
  );
}
