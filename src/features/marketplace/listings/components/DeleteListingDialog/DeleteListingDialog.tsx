import { useState } from 'react';

import { Checkbox } from '@/components/Checkbox/Checkbox';

import type { SellerListing } from '../../listings.types';
import { ListingActionDialog } from '../ListingActionDialog/ListingActionDialog';
import styles from './DeleteListingDialog.module.css';

interface DeleteListingDialogProps {
  listing: SellerListing;
  isDeleting: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const DELETE_CONFIRM = {
  label: 'Excluir definitivamente',
  icon: 'delete',
  variant: 'danger',
} as const;

function DeleteConsequences() {
  return (
    <div className={styles.consequences}>
      <strong>Ao excluir este anúncio:</strong>
      <ul className={styles.list}>
        <li>A carta sai definitivamente do marketplace e da sua loja pública.</li>
        <li>O histórico de vendas já concluídas continua no seu painel.</li>
      </ul>
    </div>
  );
}

export function DeleteListingDialog({ isDeleting, ...props }: DeleteListingDialogProps) {
  const [understood, setUnderstood] = useState(false);
  return (
    <ListingActionDialog
      {...props}
      title="Excluir anúncio?"
      subtitle="Esta ação é permanente e não pode ser desfeita."
      tone="danger"
      badge="!"
      confirm={DELETE_CONFIRM}
      canConfirm={understood}
      isConfirming={isDeleting}
    >
      <DeleteConsequences />
      <div className={styles.understood}>
        <Checkbox
          label="Entendo que esta ação não pode ser desfeita"
          checked={understood}
          onChange={(event) => setUnderstood(event.target.checked)}
        />
      </div>
    </ListingActionDialog>
  );
}
