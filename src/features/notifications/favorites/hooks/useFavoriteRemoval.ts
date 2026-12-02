import { failedNotice, favoritesTexts as t } from '../favorites.labels';
import { useSetFavorite } from '../favorites.queries';
import type { FavoriteNotice, FavoriteTarget } from '../favorites.types';
import { pendingId } from './useFavoritesTab';

type NoticeSetter = (notice: FavoriteNotice | null) => void;

export function useFavoriteRemoval(target: FavoriteTarget, setNotice: NoticeSetter) {
  const removal = useSetFavorite(target);

  const remove = (id: string) =>
    removal.mutate(
      { id, favorited: false },
      {
        onSuccess: () => setNotice({ message: t.byTarget[target].removed, tone: 'success' }),
        onError: () => setNotice(failedNotice),
      },
    );

  return { remove, removingId: pendingId(removal) };
}
