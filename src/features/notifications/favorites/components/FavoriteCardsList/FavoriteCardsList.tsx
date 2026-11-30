import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { paths } from '@/routes/paths';

import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoriteCard } from '../../favorites.types';
import { FavoriteCardItem } from '../FavoriteCardItem/FavoriteCardItem';
import styles from './FavoriteCardsList.module.css';

interface FavoriteCardsListProps {
  favorites: FavoriteCard[];
  isSearching: boolean;
  removingId?: string;
  onRemove: (favorite: FavoriteCard) => void;
}

export function FavoriteCardsState({ isError }: { isError: boolean }) {
  if (isError) return <ErrorState title={t.loadError} message="" />;
  return <LoadingState message={t.loading} />;
}

function NoFavorites({ isSearching }: { isSearching: boolean }) {
  if (isSearching) return <EmptyState title={t.noMatch} message="" />;
  return (
    <EmptyState title={t.empty} message="">
      <ButtonLink to={paths.search}>{t.explore}</ButtonLink>
    </EmptyState>
  );
}

export function FavoriteCardsList({
  favorites,
  isSearching,
  removingId,
  onRemove,
}: FavoriteCardsListProps) {
  if (favorites.length === 0) return <NoFavorites isSearching={isSearching} />;
  return (
    <ul className={styles.grid} aria-label={t.tabs.cards}>
      {favorites.map((favorite) => (
        <FavoriteCardItem
          key={favorite.id}
          favorite={favorite}
          isRemoving={removingId === favorite.card.id}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}
