import { FavoriteAlbumsList } from '../../favorites/components/FavoriteAlbumsList/FavoriteAlbumsList';
import { FavoritesResults } from '../../components/FavoritesResults/FavoritesResults';
import { FavoritesShell } from '../../components/FavoritesShell/FavoritesShell';
import { useFavoriteAlbumsPage } from '../../favorites/hooks/useFavoriteAlbumsPage';

export function FavoriteAlbumsPage() {
  const page = useFavoriteAlbumsPage();
  return (
    <FavoritesShell active="albums" tab={page}>
      <FavoritesResults list={page.list}>
        {(favorites) => (
          <FavoriteAlbumsList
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
