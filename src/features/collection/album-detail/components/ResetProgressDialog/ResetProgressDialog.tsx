import { useId } from 'react';

import { Button } from '@/components/Button/Button';
import { Modal } from '@/components/Modal/Modal';

import { albumActionsTexts as texts } from '../../album-detail.labels';
import { useResetAlbumProgress } from '../../album-detail.queries';
import styles from './ResetProgressDialog.module.css';

export interface AlbumToReset {
  albumId: string;
  title: string;
}

interface ResetProgressDialogProps {
  album: AlbumToReset | null;
  onClose: () => void;
  onReset: () => void;
}

type ResetMutation = ReturnType<typeof useResetAlbumProgress>;

interface ResetActionsProps {
  reset: ResetMutation;
  onCancel: () => void;
}

function ResetActions({ reset, onCancel }: ResetActionsProps) {
  return (
    <>
      <Button variant="secondary" disabled={reset.isPending} onClick={onCancel}>
        {texts.cancel}
      </Button>
      <Button
        variant="danger"
        className={styles.reset}
        disabled={reset.isPending}
        aria-busy={reset.isPending}
        onClick={() => reset.mutate()}
      >
        {reset.isPending ? texts.resetting : texts.resetConfirm}
      </Button>
    </>
  );
}

const DIALOG_LOOK = {
  open: true,
  role: 'alertdialog',
  variant: 'confirm',
  title: texts.resetTitle,
} as const;

interface ResetMessageProps {
  id: string;
  title: string;
  error: Error | null;
}

/** O texto do frame com o título do álbum e, se a API recusar, o motivo na própria confirmação. */
function ResetMessage({ id, title, error }: ResetMessageProps) {
  return (
    <>
      <p id={id} className={styles.message}>
        {texts.resetMessage(title)}
      </p>
      {error && (
        <p className={styles.error} role="alert">
          {error.message}
        </p>
      )}
    </>
  );
}

function ResetProgressDialogContent({
  album,
  onClose,
  onReset,
}: ResetProgressDialogProps & { album: AlbumToReset }) {
  const reset = useResetAlbumProgress(album.albumId, onReset);
  const messageId = useId();
  return (
    <Modal
      {...DIALOG_LOOK}
      descriptionId={messageId}
      dismissible={!reset.isPending}
      onClose={onClose}
      footer={<ResetActions reset={reset} onCancel={onClose} />}
    >
      <ResetMessage id={messageId} title={album.title} error={reset.error} />
    </Modal>
  );
}

/**
 * A confirmação do frame 1160-27304: "Cancelar" e "✕" fecham sem mudar nada (R8); confirmar reseta e avisa quem abriu,
 * que fecha a confirmação e mostra o aviso de sucesso (R3, R4, R7).
 */
export function ResetProgressDialog({ album, onClose, onReset }: ResetProgressDialogProps) {
  if (!album) return null;
  return <ResetProgressDialogContent album={album} onClose={onClose} onReset={onReset} />;
}
