import { useId } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/Button/Button';
import { Modal } from '@/components/Modal/Modal';
import { paths } from '@/routes/paths';

import { albumsLabels } from '../../collection.labels';
import { useRemoveAlbum } from '../../collection.queries';
import { albumRemovedState } from '../../hooks/useAlbumRemovedNotice';
import styles from './RemoveAlbumDialog.module.css';

export interface AlbumToRemove {
  albumId: string;
  title: string;
}

interface RemoveAlbumDialogProps {
  album: AlbumToRemove | null;
  onClose: () => void;
}

interface RemoveAlbumActionsProps {
  isRemoving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function RemoveAlbumActions({ isRemoving, onCancel, onConfirm }: RemoveAlbumActionsProps) {
  return (
    <>
      <Button variant="secondary" disabled={isRemoving} onClick={onCancel}>
        {albumsLabels.cancel}
      </Button>
      <Button
        variant="danger"
        className={styles.remove}
        disabled={isRemoving}
        aria-busy={isRemoving}
        onClick={onConfirm}
      >
        {isRemoving ? albumsLabels.removing : albumsLabels.removeConfirm}
      </Button>
    </>
  );
}

function RemoveAlbumMessage({ id, title, error }: { id: string; title: string; error?: string }) {
  return (
    <>
      <p id={id} className={styles.message}>
        {albumsLabels.removeMessage(title)}
      </p>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </>
  );
}

function useAlbumRemoval(album: AlbumToRemove, onClose: () => void) {
  const navigate = useNavigate();
  const removal = useRemoveAlbum(
    () => void navigate(paths.albums, { replace: true, state: albumRemovedState }),
  );
  const actions: RemoveAlbumActionsProps = {
    isRemoving: removal.isPending,
    onCancel: onClose,
    onConfirm: () => removal.mutate(album.albumId),
  };
  return { actions, isRemoving: removal.isPending, error: removal.error?.message };
}

const DIALOG_LOOK = { open: true, role: 'alertdialog', variant: 'confirm' } as const;

function RemoveAlbumDialogContent({
  album,
  onClose,
}: {
  album: AlbumToRemove;
  onClose: () => void;
}) {
  const removal = useAlbumRemoval(album, onClose);
  const messageId = useId();

  return (
    <Modal
      {...DIALOG_LOOK}
      title={albumsLabels.removeTitle}
      descriptionId={messageId}
      dismissible={!removal.isRemoving}
      onClose={onClose}
      footer={<RemoveAlbumActions {...removal.actions} />}
    >
      <RemoveAlbumMessage id={messageId} title={album.title} error={removal.error} />
    </Modal>
  );
}

export function RemoveAlbumDialog({ album, onClose }: RemoveAlbumDialogProps) {
  if (!album) return null;
  return <RemoveAlbumDialogContent album={album} onClose={onClose} />;
}
