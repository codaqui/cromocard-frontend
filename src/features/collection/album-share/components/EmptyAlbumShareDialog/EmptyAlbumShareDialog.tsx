import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';

import { albumShareTexts as texts } from '../../album-share.labels';
import styles from './EmptyAlbumShareDialog.module.css';

interface EmptyAlbumShareDialogProps {
  open: boolean;
  albumTitle: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/** "Compartilhar um álbum vazio?" antes do modal, com o álbum em 0% (R7, frame 1160-26693). */
export function EmptyAlbumShareDialog({
  open,
  albumTitle,
  onCancel,
  onConfirm,
}: EmptyAlbumShareDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      variant="alert"
      title={texts.emptyTitle}
      message={<span className={styles.message}>{texts.emptyMessage(albumTitle)}</span>}
      cancelLabel={texts.emptyCancel}
      confirmLabel={texts.emptyConfirm}
      onCancel={onCancel}
      onConfirm={() => onConfirm()}
    />
  );
}
