import { FavoriteCardsList } from '../../favorites/components/FavoriteCardsList/FavoriteCardsList';
import { FavoritesResults } from '../../components/FavoritesResults/FavoritesResults';
import { FavoritesShell } from '../../components/FavoritesShell/FavoritesShell';
import { useFavoriteCardsPage } from '../../favorites/hooks/useFavoriteCardsPage';

export function FavoritesPage() {
  const page = useFavoriteCardsPage();
  return (
    <FavoritesShell active="cards" tab={page}>
      <FavoritesResults list={page.list}>
        {(favorites) => (
          <FavoriteCardsList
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
