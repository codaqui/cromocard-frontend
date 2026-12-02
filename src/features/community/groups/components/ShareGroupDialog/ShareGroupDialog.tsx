import { useId, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Modal } from '@/components/Modal/Modal';
import { groupShareUrlFor } from '@/routes/paths';

import styles from './ShareGroupDialog.module.css';

interface ShareGroupDialogProps {
  group: { id: string; name: string } | null;
  onClose: () => void;
}

type CopyState = 'idle' | 'copied' | 'failed';

const copyMessages: Record<CopyState, string> = {
  idle: '',
  copied: 'Link copiado para a área de transferência.',
  failed: 'Não foi possível copiar. Selecione o link e copie manualmente.',
};

function useCopyLink(url: string) {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const copy = () =>
    navigator.clipboard.writeText(url).then(
      () => setCopyState('copied'),
      () => setCopyState('failed'),
    );
  return { message: copyMessages[copyState], copy };
}

function ShareLink({ url }: { url: string }) {
  const inputId = useId();
  const link = useCopyLink(url);
  return (
    <>
      <label className={styles.label} htmlFor={inputId}>
        Link do grupo
      </label>
      <div className={styles.field}>
        <input id={inputId} className={styles.input} value={url} readOnly />
        <Button className={styles.copy} onClick={() => void link.copy()}>
          Copiar link
        </Button>
      </div>
      <p className={styles.status} role="status">
        {link.message}
      </p>
    </>
  );
}

export function ShareGroupDialog({ group, onClose }: ShareGroupDialogProps) {
  return (
    <Modal
      open={group !== null}
      title="Compartilhar grupo"
      subtitle="Convide colecionadores para o grupo."
      icon="link"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      {group && <ShareLink key={group.id} url={groupShareUrlFor(group.id)} />}
    </Modal>
  );
}
