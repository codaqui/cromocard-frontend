import { useId } from 'react';

import { Button } from '@/components/Button/Button';
import { Modal } from '@/components/Modal/Modal';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import type { AlbumCard } from '../../album-detail.types';
import styles from './RemoveCardDialog.module.css';

interface RemoveCardDialogProps {
  card: AlbumCard;
  onConfirm: (card: AlbumCard) => void;
  onCancel: () => void;
}

function RemoveCardActions({ card, onConfirm, onCancel }: RemoveCardDialogProps) {
  return (
    <>
      <Button variant="secondary" onClick={onCancel}>
        {texts.removeCancel}
      </Button>
      <Button variant="danger" className={styles.remove} onClick={() => onConfirm(card)}>
        {texts.removeConfirm}
      </Button>
    </>
  );
}

/** Confirmação da lixeira no estilo de "Remover o álbum da sua coleção?" (`1160-27915`), até ter frame (CCD018, L4, L8). */
export function RemoveCardDialog(props: RemoveCardDialogProps) {
  const messageId = useId();
  return (
    <Modal
      open
      role="alertdialog"
      variant="confirm"
      title={texts.removeTitle(props.card.name)}
      descriptionId={messageId}
      onClose={props.onCancel}
      footer={<RemoveCardActions {...props} />}
    >
      <p id={messageId} className={styles.message}>
        {texts.removeMessage(props.card.name)}
      </p>
    </Modal>
  );
}
