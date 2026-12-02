import { Button } from '@/components/Button/Button';
import { CardThumb } from '@/components/CardThumb/CardThumb';
import { EMPTY_VALUE } from '@/utils/emptyValue';

import { publicAlbumLabels as labels } from '../../public-album.labels';
import type { PublicAlbum } from '../../public-album.types';
import styles from './AlbumHero.module.css';

export type AlbumAction = 'add' | 'favorite';

interface AlbumHeroProps {
  album: PublicAlbum;
  onAction: (action: AlbumAction) => void;
}

function AlbumStats({ album }: { album: PublicAlbum }) {
  const stats = [
    { label: labels.stats.cards, value: album.totalCards.toLocaleString('pt-BR') },
    { label: labels.stats.year, value: album.year?.toString() ?? EMPTY_VALUE },
    { label: labels.stats.category, value: album.category?.name ?? EMPTY_VALUE },
  ];
  return (
    <dl className={styles.stats}>
      {stats.map(({ label, value }) => (
        <div key={label} className={styles.stat}>
          <dt className={styles.statLabel}>{label}</dt>
          <dd className={styles.statValue}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AlbumHero({ album, onAction }: AlbumHeroProps) {
  return (
    <section className={styles.hero} aria-labelledby="album-title">
      <div className={styles.cover}>
        <CardThumb src={album.coverUrl} alt={`Capa do álbum ${album.title}`} />
      </div>
      <div className={styles.details}>
        <p className={styles.eyebrow}>{labels.eyebrow(album.category?.name)}</p>
        <h1 id="album-title" className={styles.title}>
          {album.title}
        </h1>
        {album.description && <p className={styles.description}>{album.description}</p>}
        <AlbumStats album={album} />
        <div className={styles.actions}>
          <Button onClick={() => onAction('add')}>{labels.addToCollection}</Button>
          <Button variant="secondary" onClick={() => onAction('favorite')}>
            {labels.favorite}
          </Button>
        </div>
      </div>
    </section>
  );
}
