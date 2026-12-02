import { useId } from 'react';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { albumDetailPathFor } from '@/routes/paths';
import { cn } from '@/utils/cn';

import { hasFewMissing, isNearlyComplete } from '../../collection.albums';
import { formatPercent, formatPriceWithCents } from '../../collection.format';
import { albumsLabels } from '../../collection.labels';
import type { CollectionAlbum } from '../../collection.types';
import { AlbumOptionsMenu } from '../AlbumOptionsMenu/AlbumOptionsMenu';
import styles from './CollectionAlbumCard.module.css';

interface AlbumProps {
  album: CollectionAlbum;
}

function subtitleOf({ publisher, description }: CollectionAlbum): string {
  return [publisher, description].filter(Boolean).join(' • ');
}

function AlbumCover({ album }: AlbumProps) {
  return (
    <div className={styles.cover}>
      {album.coverUrl && <img src={album.coverUrl} alt="" className={styles.image} />}
      {isNearlyComplete(album) && (
        <span className={styles.nearlyComplete}>{albumsLabels.nearlyComplete}</span>
      )}
      <p className={styles.coverFooter}>
        {album.year !== null && <span>{albumsLabels.year(album.year)}</span>}
        <span className={styles.value}>{formatPriceWithCents(album.estimatedValue)}</span>
      </p>
    </div>
  );
}

function AlbumHeading({ album, titleId }: AlbumProps & { titleId: string }) {
  const subtitle = subtitleOf(album);

  return (
    <header className={styles.heading}>
      <div className={styles.headingText}>
        {album.category && <p className={styles.category}>{album.category.name}</p>}
        <h2 id={titleId} className={styles.title}>
          {album.title}
        </h2>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <AlbumOptionsMenu albumId={album.albumId} title={album.title} />
    </header>
  );
}

function AlbumProgress({ album, titleId }: AlbumProps & { titleId: string }) {
  const { ownedCards, totalCards, progressPercentage } = album;

  return (
    <div className={styles.progressBlock}>
      <p className={styles.progressLabels}>
        <span>{albumsLabels.cardsOf(ownedCards, totalCards)}</span>
        <span className={styles.percent}>
          {albumsLabels.completed(formatPercent(progressPercentage))}
        </span>
      </p>
      <progress
        className={styles.progress}
        value={progressPercentage}
        max={100}
        aria-labelledby={titleId}
      />
    </div>
  );
}

interface AlbumStatProps {
  icon: IconName;
  title: string;
  text: string;
  warningIcon?: boolean;
  warning?: boolean;
}

function AlbumStat({ icon, title, text, warningIcon = false, warning = false }: AlbumStatProps) {
  return (
    <div className={styles.stat}>
      <span className={cn(styles.statIcon, warningIcon && styles.warningIcon)}>
        <Icon name={icon} size={18} />
      </span>
      <p className={styles.statText}>
        <span className={styles.statTitle}>{title}</span>
        <span className={cn(warning && styles.warningText)}>{text}</span>
      </p>
    </div>
  );
}

function AlbumStats({ album }: AlbumProps) {
  const fewMissing = hasFewMissing(album);
  const missingText = fewMissing
    ? albumsLabels.fewMissing(album.missingCards)
    : albumsLabels.missingCards(album.missingCards);

  return (
    <div className={styles.stats}>
      <AlbumStat
        icon="hourglass"
        title={albumsLabels.missingTitle}
        text={missingText}
        warningIcon
        warning={fewMissing}
      />
      <AlbumStat
        icon="swapHoriz"
        title={albumsLabels.extraTitle}
        text={albumsLabels.extraCopies(album.extraCopies)}
      />
    </div>
  );
}

export function CollectionAlbumCard({ album }: AlbumProps) {
  const titleId = useId();

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <AlbumCover album={album} />
      <div className={styles.body}>
        <AlbumHeading album={album} titleId={titleId} />
        <AlbumProgress album={album} titleId={titleId} />
        <AlbumStats album={album} />
        <ButtonLink to={albumDetailPathFor(album.albumId)} size="sm" className={styles.open}>
          <Icon name="checklist" size={18} />
          {albumsLabels.open}
        </ButtonLink>
      </div>
    </article>
  );
}
