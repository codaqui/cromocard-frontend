import { Link } from 'react-router';

import { paths } from '@/routes/paths';

import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoritesSummary, FavoriteTarget } from '../../favorites.types';
import styles from './FavoritesToolbar.module.css';

type FavoriteKind = keyof typeof t.tabs;

const kinds: readonly { kind: FavoriteKind; to: string }[] = [
  { kind: 'cards', to: paths.favorites },
  { kind: 'albums', to: paths.favoriteAlbums },
  { kind: 'groups', to: paths.favoriteGroups },
];

interface KindTabsProps {
  active: FavoriteTarget;
  summary?: FavoritesSummary;
}

interface FavoritesToolbarProps extends KindTabsProps {
  search: string;
  onSearch: (value: string) => void;
}

function KindTabs({ active, summary }: KindTabsProps) {
  return (
    <nav className={styles.kinds} aria-label="Tipo de favorito">
      {kinds.map(({ kind, to }) => (
        <Link
          key={kind}
          to={to}
          className={kind === active ? styles.active : styles.kind}
          aria-current={kind === active ? 'page' : undefined}
        >
          {t.tabCount(t.tabs[kind], summary?.[kind])}
        </Link>
      ))}
    </nav>
  );
}

export function FavoritesToolbar({ active, summary, search, onSearch }: FavoritesToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <KindTabs active={active} summary={summary} />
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
