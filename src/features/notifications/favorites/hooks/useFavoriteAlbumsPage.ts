import { failedNotice, favoritesTexts as t } from '../favorites.labels';
import { useFavoriteList, useSetFavorite } from '../favorites.queries';
import type { FavoriteAlbum, FavoriteNotice } from '../favorites.types';
import { pendingId, useFavoritesTab } from './useFavoritesTab';

type NoticeSetter = (notice: FavoriteNotice | null) => void;

function useAlbumRemoval(setNotice: NoticeSetter) {
  const removal = useSetFavorite('albums');
  const restoral = useSetFavorite('albums');

  const undo = (albumId: string) => {
    setNotice(null);
    restoral.mutate({ id: albumId, favorited: true }, { onError: () => setNotice(failedNotice) });
  };

  const removedNotice = ({ album }: FavoriteAlbum): FavoriteNotice => ({
    message: t.album.removed(album.title),
    tone: 'success',
    action: { label: t.undo, onClick: () => undo(album.id) },
  });

  const remove = (favorite: FavoriteAlbum) =>
    removal.mutate(
      { id: favorite.album.id, favorited: false },
      {
        onSuccess: () => setNotice(removedNotice(favorite)),
        onError: () => setNotice(failedNotice),
      },
    );

  return { remove, removingId: pendingId(removal) };
}

export function useFavoriteAlbumsPage() {
  const tab = useFavoritesTab();
  const list = useFavoriteList('albums', tab.term);
  const removal = useAlbumRemoval(tab.setNotice);
  return { ...tab, list, ...removal };
}
