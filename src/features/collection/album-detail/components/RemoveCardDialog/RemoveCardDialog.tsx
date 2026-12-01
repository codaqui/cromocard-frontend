import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import type { AlbumCard } from '../../album-detail.types';

interface RemoveCardDialogProps {
  card: AlbumCard | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmação da lixeira no estilo de "Remover o álbum da sua coleção?" (`1160-27915`), até ter frame (CCD018, L4, L8). */
export function RemoveCardDialog({ card, onConfirm, onCancel }: RemoveCardDialogProps) {
  const name = card?.name ?? '';
  return (
    <ConfirmDialog
      open={card !== null}
      title={texts.removeTitle(name)}
      message={texts.removeMessage(name)}
      confirmLabel={texts.removeConfirm}
      cancelLabel={texts.removeCancel}
      tone="danger"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
