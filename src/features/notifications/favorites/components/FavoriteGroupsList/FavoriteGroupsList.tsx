import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { paths } from '@/routes/paths';

import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoriteGroup } from '../../favorites.types';
import { FavoriteGroupItem } from '../FavoriteGroupItem/FavoriteGroupItem';
import styles from './FavoriteGroupsList.module.css';

interface FavoriteGroupsListProps {
  favorites: FavoriteGroup[];
  isSearching: boolean;
  removingId?: string;
  onRemove: (favorite: FavoriteGroup) => void;
}

function NoFavoriteGroups({ isSearching }: { isSearching: boolean }) {
  if (isSearching) return <EmptyState title={t.group.noMatch} message="" />;
  return (
    <EmptyState title={t.group.empty} message="">
      <ButtonLink to={paths.communities}>{t.group.explore}</ButtonLink>
    </EmptyState>
  );
}

export function FavoriteGroupsList({
  favorites,
  isSearching,
  removingId,
  onRemove,
}: FavoriteGroupsListProps) {
  if (favorites.length === 0) return <NoFavoriteGroups isSearching={isSearching} />;
  return (
    <ul className={styles.list} aria-label={t.tabs.groups}>
      {favorites.map((favorite) => (
        <FavoriteGroupItem
          key={favorite.id}
          favorite={favorite}
          isRemoving={removingId === favorite.group.id}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}
