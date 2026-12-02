import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { paths } from '@/routes/paths';

import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoriteAlbum } from '../../favorites.types';
import { FavoriteAlbumItem } from '../FavoriteAlbumItem/FavoriteAlbumItem';
import styles from './FavoriteAlbumsList.module.css';

interface FavoriteAlbumsListProps {
  favorites: FavoriteAlbum[];
  isSearching: boolean;
  removingId?: string;
  onRemove: (favorite: FavoriteAlbum) => void;
}

function NoFavoriteAlbums({ isSearching }: { isSearching: boolean }) {
  if (isSearching) return <EmptyState title={t.album.noMatch} message="" />;
  return (
    <EmptyState title={t.album.empty} message="">
      <ButtonLink to={paths.search}>{t.album.search}</ButtonLink>
    </EmptyState>
  );
}

export function FavoriteAlbumsList({
  favorites,
  isSearching,
  removingId,
  onRemove,
}: FavoriteAlbumsListProps) {
  if (favorites.length === 0) return <NoFavoriteAlbums isSearching={isSearching} />;
  return (
    <ul className={styles.grid} aria-label={t.tabs.albums}>
      {favorites.map((favorite) => (
        <FavoriteAlbumItem
          key={favorite.id}
          favorite={favorite}
          isRemoving={removingId === favorite.album.id}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}
