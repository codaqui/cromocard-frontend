import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import type { AlbumCard } from '../../album-detail.types';

interface RemoveCardDialogProps {
  card: AlbumCard;
  onConfirm: (card: AlbumCard) => void;
  onCancel: () => void;
}

/** Confirmação da lixeira no estilo de "Remover o álbum da sua coleção?" (`1160-27915`), até ter frame (CCD018, L4, L8). */
export function RemoveCardDialog({ card, onConfirm, onCancel }: RemoveCardDialogProps) {
  return (
    <ConfirmDialog
      open
      title={texts.removeTitle(card.name)}
      message={texts.removeMessage(card.name)}
      confirmLabel={texts.removeConfirm}
      cancelLabel={texts.removeCancel}
      tone="danger"
      onConfirm={() => onConfirm(card)}
      onCancel={onCancel}
    />
  );
}
