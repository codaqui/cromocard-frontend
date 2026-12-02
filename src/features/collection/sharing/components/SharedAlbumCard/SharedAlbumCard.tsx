import { useId } from 'react';

import { Button } from '@/components/Button/Button';

import { sharedAlbumLabels, sharedPageLabels } from '../../sharing.labels';
import type { SharedAlbum } from '../../sharing.types';
import styles from './SharedAlbumCard.module.css';

interface SharedAlbumCardProps {
  album: SharedAlbum;
  selected: boolean;
  onSelect: () => void;
}

function AlbumProgress({ album, titleId }: { album: SharedAlbum; titleId: string }) {
  const { ownedCards, totalCards, progressPercentage } = album;

  return (
    <>
      <p className={styles.progressLabels}>
        <span>{sharedAlbumLabels.cardsOf(ownedCards, totalCards)}</span>
        <span className={styles.percent}>{sharedAlbumLabels.completed(progressPercentage)}</span>
      </p>
      <progress
        className={styles.progress}
        value={progressPercentage}
        max={100}
        aria-labelledby={titleId}
      />
    </>
  );
}

/** Álbum da coleção pública: capa, título e progresso (R9); "Ver cartas" mostra as cartas dele. */
export function SharedAlbumCard({ album, selected, onSelect }: SharedAlbumCardProps) {
  const titleId = useId();

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <div className={styles.cover}>
        {album.coverUrl && <img src={album.coverUrl} alt="" loading="lazy" />}
      </div>
      <h3 id={titleId} className={styles.title}>
        {album.title}
      </h3>
      <AlbumProgress album={album} titleId={titleId} />
      <Button
        variant={selected ? 'primary' : 'secondary'}
        size="sm"
        aria-pressed={selected}
        onClick={onSelect}
      >
        {sharedPageLabels.viewCards}
      </Button>
    </article>
  );
}
