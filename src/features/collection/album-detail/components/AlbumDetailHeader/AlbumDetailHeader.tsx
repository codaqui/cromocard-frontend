import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { ShareProgressButton } from '@/features/collection';
import { albumDetailPathFor, paths } from '@/routes/paths';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import { albumProgressOf } from '../../album-detail.progress';
import type { CollectionAlbum } from '../../album-detail.types';
import { AlbumProgressPanel } from '../AlbumProgressPanel/AlbumProgressPanel';
import { AlbumStats } from '../AlbumStats/AlbumStats';
import styles from './AlbumDetailHeader.module.css';

interface AlbumDetailHeaderProps {
  album: CollectionAlbum;
  onAddCard: () => void;
}

function Breadcrumb({ title }: { title: string }) {
  return (
    <nav aria-label={texts.breadcrumbLabel} className={styles.breadcrumb}>
      <Icon name="homeOutline" size={14} />
      <Link to={paths.home}>{texts.home}</Link>
      <span aria-hidden="true">/</span>
      <Link to={paths.albums}>{texts.albums}</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page" className={styles.current}>
        {title}
      </span>
    </nav>
  );
}

function AlbumSwitcher({ album }: { album: CollectionAlbum }) {
  const navigate = useNavigate();
  return (
    <label className={styles.switcher}>
      <span className={styles.switcherLabel}>{texts.collectionSelect}</span>
      <span className={styles.switcherControl}>
        <Icon name="cards" size={16} />
        <select
          value={album.albumId}
          onChange={(event) => void navigate(albumDetailPathFor(event.target.value))}
        >
          {album.collectionAlbums.map((option) => (
            <option key={option.albumId} value={option.albumId}>
              {option.title}
            </option>
          ))}
        </select>
        <Icon name="expandMore" size={18} />
      </span>
    </label>
  );
}

function AlbumCover({ album }: { album: CollectionAlbum }) {
  if (!album.coverUrl) {
    return (
      <span className={styles.cover} role="img" aria-label={album.title}>
        <Icon name="bookOutline" size={32} />
      </span>
    );
  }
  return <img className={styles.cover} src={album.coverUrl} alt={album.title} />;
}

function AlbumMeta({ album }: { album: CollectionAlbum }) {
  const facts = [album.publisher, album.category?.name].filter(Boolean);
  return (
    <p className={styles.meta}>
      {facts.map((fact) => `${String(fact)} • `).join('')}
      <strong>{texts.cardsCount(album.totalCards)}</strong>
    </p>
  );
}

/** "⋯" aparece sem ação até a CCD035 e a CCD011 (L12); "Compartilhar progresso" é a CCD020. */
function HeaderActions({ album, onAddCard }: AlbumDetailHeaderProps) {
  return (
    <div className={styles.actions}>
      <ShareProgressButton album={album} label={texts.share} className={styles.secondary} />
      <Button className={styles.add} onClick={onAddCard}>
        <Icon name="addCircle" size={16} />
        {texts.addCard}
      </Button>
      <Button variant="secondary" className={styles.more} disabled aria-label={texts.moreActions}>
        <Icon name="moreHoriz" size={18} />
      </Button>
    </div>
  );
}

/** O progresso sai do total do álbum e das contagens das abas, que a marcação move na hora (CCD019 R8). */
function AlbumProgressSummary({ album }: { album: CollectionAlbum }) {
  const progress = albumProgressOf(album.totalCards, album.counts);
  return (
    <div className={styles.progress}>
      <AlbumProgressPanel progress={progress} />
      <AlbumStats progress={progress} counts={album.counts} estimatedValue={album.estimatedValue} />
    </div>
  );
}

export function AlbumDetailHeader({ album, onAddCard }: AlbumDetailHeaderProps) {
  return (
    <>
      <div className={styles.top}>
        <Breadcrumb title={album.title} />
        <AlbumSwitcher album={album} />
      </div>
      <section className={styles.hero} aria-labelledby="album-detail-title">
        <AlbumCover album={album} />
        <div className={styles.info}>
          <h1 id="album-detail-title" className={styles.title}>
            {album.title}
          </h1>
          <AlbumMeta album={album} />
        </div>
        <HeaderActions album={album} onAddCard={onAddCard} />
        <AlbumProgressSummary album={album} />
      </section>
    </>
  );
}
