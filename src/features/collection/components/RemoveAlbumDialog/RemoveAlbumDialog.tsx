import { useNavigate } from 'react-router';

import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { paths } from '@/routes/paths';

import { albumsLabels } from '../../collection.labels';
import { useRemoveAlbum } from '../../collection.queries';
import { albumRemovedState } from '../../hooks/useAlbumRemovedNotice';

export interface AlbumToRemove {
  albumId: string;
  title: string;
}

interface RemoveAlbumDialogProps {
  album: AlbumToRemove | null;
  onClose: () => void;
}

function RemoveAlbumDialogContent({
  album,
  onClose,
}: {
  album: AlbumToRemove;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const removal = useRemoveAlbum(
    () => void navigate(paths.albums, { replace: true, state: albumRemovedState }),
  );

  return (
    <ConfirmDialog
      open
      title={albumsLabels.removeTitle}
      message={<p>{albumsLabels.removeMessage(album.title)}</p>}
      confirmLabel={albumsLabels.removeConfirm}
      tone="danger"
      isConfirming={removal.isPending}
      errorMessage={removal.error?.message}
      onConfirm={() => removal.mutate(album.albumId)}
      onCancel={onClose}
    />
  );
}

export function RemoveAlbumDialog({ album, onClose }: RemoveAlbumDialogProps) {
  if (!album) return null;
  return <RemoveAlbumDialogContent album={album} onClose={onClose} />;
}
