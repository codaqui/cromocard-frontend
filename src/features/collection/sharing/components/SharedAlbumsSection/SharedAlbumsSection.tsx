import { useId, useState } from 'react';

import { EmptyState } from '@/components/EmptyState/EmptyState';

import { sharedPageLabels } from '../../sharing.labels';
import type { SharedAlbum } from '../../sharing.types';
import { SharedAlbumCard } from '../SharedAlbumCard/SharedAlbumCard';
import { SharedAlbumCards } from '../SharedAlbumCards/SharedAlbumCards';
import styles from './SharedAlbumsSection.module.css';

interface SharedAlbumsSectionProps {
  username: string;
  albums: SharedAlbum[];
}

function AlbumsBrowser({ username, albums }: SharedAlbumsSectionProps) {
  const [selectedId, setSelectedId] = useState(albums[0]?.albumId);
  const selected = albums.find(({ albumId }) => albumId === selectedId);

  return (
    <>
      <ul className={styles.grid}>
        {albums.map((album) => (
          <li key={album.albumId}>
            <SharedAlbumCard
              album={album}
              selected={album.albumId === selectedId}
              onSelect={() => setSelectedId(album.albumId)}
            />
          </li>
        ))}
      </ul>
      {selected && <SharedAlbumCards key={selected.albumId} username={username} album={selected} />}
    </>
  );
}

/** Os álbuns da coleção pública, com as cartas do álbum escolhido (R9). A CCD080 pode reusar no perfil (L13). */
export function SharedAlbumsSection({ username, albums }: SharedAlbumsSectionProps) {
  const headingId = useId();

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {sharedPageLabels.albumsOf(username, albums.length)}
      </h2>
      {albums.length === 0 ? (
        <EmptyState title={sharedPageLabels.noAlbums} />
      ) : (
        <AlbumsBrowser username={username} albums={albums} />
      )}
    </section>
  );
}
