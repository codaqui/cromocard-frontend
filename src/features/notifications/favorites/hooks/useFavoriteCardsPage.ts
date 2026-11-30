import { failedNotice, favoritesTexts as t } from '../favorites.labels';
import { useFavoriteList, useSetFavorite } from '../favorites.queries';
import type { FavoriteCard } from '../favorites.types';
import { pendingId, useFavoritesTab } from './useFavoritesTab';

export function useFavoriteCardsPage() {
  const tab = useFavoritesTab();
  const list = useFavoriteList('cards', tab.term);
  const removal = useSetFavorite('cards');

  const remove = ({ card }: FavoriteCard) =>
    removal.mutate(
      { id: card.id, favorited: false },
      {
        onSuccess: () => tab.setNotice({ message: t.byTarget.cards.removed, tone: 'success' }),
        onError: () => tab.setNotice(failedNotice),
      },
    );

  return { ...tab, list, remove, removingId: pendingId(removal) };
}
