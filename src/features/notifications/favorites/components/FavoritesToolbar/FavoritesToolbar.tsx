import { Link } from 'react-router';

import { paths } from '@/routes/paths';

import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoritesSummary } from '../../favorites.types';
import styles from './FavoritesToolbar.module.css';

interface FavoritesToolbarProps {
  summary?: FavoritesSummary;
  search: string;
  onSearch: (value: string) => void;
}

function KindTabs({ summary }: { summary?: FavoritesSummary }) {
  return (
    <nav className={styles.kinds} aria-label="Tipo de favorito">
      <Link to={paths.favorites} className={styles.active} aria-current="page">
        {t.tabCount(t.tabs.cards, summary?.cards)}
      </Link>
      <Link to={paths.favoriteAlbums} className={styles.kind}>
        {t.tabCount(t.tabs.albums, summary?.albums)}
      </Link>
      <Link to={paths.favoriteGroups} className={styles.kind}>
        {t.tabCount(t.tabs.groups, summary?.groups)}
      </Link>
    </nav>
  );
}

export function FavoritesToolbar({ summary, search, onSearch }: FavoritesToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <KindTabs summary={summary} />
      <div className={styles.tools}>
        <label className={styles.search}>
          <span className={styles.searchIcon} aria-hidden="true">
            ⌕
          </span>
          <input
            type="search"
            className={styles.input}
            placeholder={t.search}
            aria-label={t.search}
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </label>
        <span className={styles.sort}>{t.recent}</span>
      </div>
    </div>
  );
}
