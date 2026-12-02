import { useId } from 'react';
import { Link } from 'react-router';

import { albumDetailPathFor } from '@/routes/paths';

import { formatPercent } from '../../collection.format';
import { collectionLabels } from '../../collection.labels';
import type { FeaturedAlbum as FeaturedAlbumData } from '../../collection.types';
import styles from './FeaturedAlbum.module.css';

interface FeaturedAlbumProps {
  album: FeaturedAlbumData;
}

function AlbumProgress({ album, titleId }: FeaturedAlbumProps & { titleId: string }) {
  const { ownedCards, totalCards, progressPercentage } = album;
  const percent = formatPercent(progressPercentage);

  return (
    <>
      <progress
        className={styles.progress}
        value={progressPercentage}
        max={100}
        aria-labelledby={titleId}
      />
      <p className={styles.progressLabel}>
        {collectionLabels.featuredProgress(ownedCards, totalCards, percent)}
      </p>
    </>
  );
}

export function FeaturedAlbum({ album }: FeaturedAlbumProps) {
  const titleId = useId();

  return (
    <section className={styles.featured} aria-labelledby={titleId}>
      <div className={styles.body}>
        <h2 id={titleId} className={styles.title}>
          {collectionLabels.featuredAlbum(album.title)}
        </h2>
        <AlbumProgress album={album} titleId={titleId} />
      </div>
      <Link to={albumDetailPathFor(album.albumId)} className={styles.open}>
        Abrir álbum
      </Link>
    </section>
  );
}
