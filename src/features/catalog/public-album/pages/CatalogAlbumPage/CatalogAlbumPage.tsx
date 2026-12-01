import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { LoginRequiredDialog } from '@/features/auth';
import { useAuth } from '@/hooks/useAuth';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';
import { paths } from '@/routes/paths';

import { AlbumCardGrid } from '../../components/AlbumCardGrid/AlbumCardGrid';
import { type AlbumAction, AlbumHero } from '../../components/AlbumHero/AlbumHero';
import { publicAlbumLabels as labels } from '../../public-album.labels';
import { usePublicAlbum } from '../../public-album.queries';
import type { PublicAlbum } from '../../public-album.types';
import styles from './CatalogAlbumPage.module.css';

const loginMessages: Record<AlbumAction, string> = {
  add: labels.loginToAdd,
  favorite: labels.loginToFavorite,
};

const memberPaths: Record<AlbumAction, string> = {
  add: paths.albums,
  favorite: paths.favoriteAlbums,
};

function useAlbumActions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [askLogin, setAskLogin] = useState<AlbumAction | null>(null);
  const onAction = (action: AlbumAction) =>
    user ? void navigate(memberPaths[action]) : setAskLogin(action);
  const dialog = (
    <LoginRequiredDialog
      open={askLogin !== null}
      onClose={() => setAskLogin(null)}
      message={askLogin ? loginMessages[askLogin] : undefined}
    />
  );
  return { onAction, dialog };
}

function AlbumContent({ album }: { album: PublicAlbum }) {
  const { onAction, dialog } = useAlbumActions();
  return (
    <article className={styles.page}>
      <nav aria-label="Caminho" className={styles.breadcrumb}>
        {labels.breadcrumb(album.title)}
      </nav>
      <AlbumHero album={album} onAction={onAction} />
      <AlbumCardGrid albumId={album.id} totalCards={album.totalCards} />
      {dialog}
    </article>
  );
}

export function CatalogAlbumPage() {
  const { id = '' } = useParams();
  const { data, isPending, error } = usePublicAlbum(id);
  if (isPending) return <LoadingState />;
  if (error instanceof ApiError && error.status === HTTP_NOT_FOUND) {
    return <EmptyState title={labels.notFoundTitle} message={labels.notFoundMessage} />;
  }
  if (!data) return <ErrorState message={labels.error} />;
  return <AlbumContent album={data} />;
}
