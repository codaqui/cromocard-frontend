import { useState } from 'react';

import { Button } from '@/components/Button/Button';

import { deleteAccountTexts as texts } from '../../users.labels';
import { DeleteAccountDialog } from '../DeleteAccountDialog/DeleteAccountDialog';
import styles from './DeleteAccountSection.module.css';

/** Bloco "Excluir conta" (CCD052, R2); vai para a página de Configurações quando a CCD051 entrar. */
export function DeleteAccountSection() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{texts.sectionTitle}</h2>
      <p className={styles.description}>{texts.sectionDescription}</p>
      <Button variant="danger" onClick={() => setIsOpen(true)}>
        {texts.openButton}
      </Button>
      <DeleteAccountDialog open={isOpen} onClose={() => setIsOpen(false)} />
    </section>
  );
}
