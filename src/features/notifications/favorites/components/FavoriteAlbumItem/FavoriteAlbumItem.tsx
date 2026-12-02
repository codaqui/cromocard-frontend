import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { albumDetailPathFor, catalogAlbumPathFor } from '@/routes/paths';

import { favoritesTexts as t } from '../../favorites.labels';
import type { FavoriteAlbum, FavoriteAlbumProgress } from '../../favorites.types';
import styles from './FavoriteAlbumItem.module.css';

const FULL = 100;

interface FavoriteAlbumItemProps {
  favorite: FavoriteAlbum;
  isRemoving: boolean;
  onRemove: (favorite: FavoriteAlbum) => void;
}

function AlbumProgress({ progress }: { progress: FavoriteAlbumProgress }) {
  const percentage = Math.min(Math.round(progress.percentage), FULL);
  return (
    <div className={styles.progress}>
      <p className={styles.counts}>
        {t.album.progress(progress.ownedCards, progress.totalCards)}
        <span className={styles.percentage}>{t.album.percentage(percentage)}</span>
      </p>
      <div
        className={styles.bar}
        role="progressbar"
        aria-label={t.album.progressLabel}
        aria-valuemin={0}
        aria-valuemax={FULL}
        aria-valuenow={percentage}
      >
        <span style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function AlbumCover({ favorite, isRemoving, onRemove }: FavoriteAlbumItemProps) {
  const { album } = favorite;
  return (
    <div className={styles.cover}>
      {album.coverUrl && <img src={album.coverUrl} alt="" className={styles.image} />}
      <button
        type="button"
        className={styles.heart}
        aria-label={t.removeFrom(album.title)}
        disabled={isRemoving}
        onClick={() => onRemove(favorite)}
      >
        ♥
      </button>
      <div className={styles.caption}>
        <p className={styles.title}>{album.title}</p>
        <p className={styles.details}>{t.album.details(album.publisher, album.totalCards)}</p>
      </div>
    </div>
  );
}

export function FavoriteAlbumItem(props: FavoriteAlbumItemProps) {
  const { album, progress } = props.favorite;
  return (
    <li className={styles.item}>
      <AlbumCover {...props} />
      {progress && <AlbumProgress progress={progress} />}
      <div className={styles.actions}>
        <ButtonLink to={catalogAlbumPathFor(album.id)} className={styles.action}>
          {t.album.open}
        </ButtonLink>
        {progress && (
          <ButtonLink
            to={albumDetailPathFor(album.id)}
            variant="secondary"
            className={styles.action}
          >
            {t.album.missing}
          </ButtonLink>
        )}
      </div>
    </li>
  );
}
