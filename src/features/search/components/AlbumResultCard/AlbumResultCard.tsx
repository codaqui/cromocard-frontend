import { Badge } from '@/components/Badge/Badge';
import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { catalogAlbumPathFor } from '@/routes/paths';

import { searchLabels } from '../../search.labels';
import type { AlbumResult } from '../../search.types';
import styles from '../ResultCard/ResultCard.module.css';

export function AlbumResultCard({ album }: { album: AlbumResult }) {
  const title = searchLabels.albumTitle(album.title);
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.meta}>
        {searchLabels.albumMeta(album.category?.name, album.totalCards)}
      </p>
      <div className={styles.actions}>
        <Badge tone="info" shape="tag">
          {searchLabels.official}
        </Badge>
        <ButtonLink
          className={styles.action}
          to={catalogAlbumPathFor(album.id)}
          aria-label={`${searchLabels.seeAlbum} ${title}`}
        >
          {searchLabels.seeAlbum}
        </ButtonLink>
      </div>
    </article>
  );
}
