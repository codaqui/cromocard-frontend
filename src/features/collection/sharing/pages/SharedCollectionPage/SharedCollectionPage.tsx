import { useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';

import { SharedAlbumsSection } from '../../components/SharedAlbumsSection/SharedAlbumsSection';
import { sharedPageLabels } from '../../sharing.labels';
import { useSharedCollection } from '../../sharing.queries';
import { initialsOf } from '../../sharing.snapshot';
import type { SharedCollection } from '../../sharing.types';
import styles from './SharedCollectionPage.module.css';

const isNotFound = (error: Error) => error instanceof ApiError && error.status === HTTP_NOT_FOUND;

function totalsOf({ albums }: SharedCollection): string {
  const owned = albums.reduce((total, album) => total + album.ownedCards, 0);
  return sharedPageLabels.totals(albums.length, owned);
}

function ProfileHeader({ shared }: { shared: SharedCollection }) {
  const { username } = shared.owner;

  return (
    <header className={styles.header}>
      <span className={styles.avatar} aria-hidden="true">
        {initialsOf(username)}
      </span>
      <div className={styles.identity}>
        <h1 className={styles.name}>{username}</h1>
        {shared.isPublic && <p className={styles.detail}>{totalsOf(shared)}</p>}
      </div>
    </header>
  );
}

function CollectionBody({ shared }: { shared: SharedCollection }) {
  const { username } = shared.owner;
  if (!shared.isPublic) {
    return (
      <EmptyState
        title={sharedPageLabels.privateTitle}
        message={sharedPageLabels.privateMessage(username)}
      />
    );
  }
  return <SharedAlbumsSection username={username} albums={shared.albums} />;
}

/** `/u/<nome de usuário>`: o perfil público e, com a coleção pública, os álbuns (R9, R15, L12). */
export function SharedCollectionPage() {
  const { username = '' } = useParams();
  const { data, isPending, error } = useSharedCollection(username);

  if (isPending) return <LoadingState />;
  if (error && isNotFound(error)) {
    return (
      <EmptyState
        title={sharedPageLabels.notFoundTitle}
        message={sharedPageLabels.notFoundMessage}
      />
    );
  }
  if (error) return <ErrorState message={error.message} />;
  return (
    <div className={styles.page}>
      <ProfileHeader shared={data} />
      <CollectionBody shared={data} />
    </div>
  );
}
