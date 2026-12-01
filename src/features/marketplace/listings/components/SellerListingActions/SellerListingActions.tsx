import { cn } from '@/utils/cn';

import type { SellerListing } from '../../listings.types';
import styles from './SellerListingActions.module.css';

export interface SellerListingActionHandlers {
  onEdit: (listing: SellerListing) => void;
  onRestock: (listing: SellerListing) => void;
  onPause: (listing: SellerListing) => void;
  onReactivate: (listing: SellerListing) => void;
  onDelete: (listing: SellerListing) => void;
}

interface ActionButton {
  label: string;
  tone: 'filled' | 'outline' | 'accent' | 'danger';
  run: keyof SellerListingActionHandlers;
}

const EDIT: ActionButton = { label: 'Editar', tone: 'filled', run: 'onEdit' };
const DELETE: ActionButton = { label: 'Excluir', tone: 'danger', run: 'onDelete' };

function middleActionOf({ status, soldOut }: SellerListing): ActionButton {
  if (status === 'PAUSED') return { label: 'Reativar', tone: 'accent', run: 'onReactivate' };
  if (soldOut) return { label: 'Repor estoque', tone: 'outline', run: 'onRestock' };
  return { label: 'Pausar', tone: 'outline', run: 'onPause' };
}

export function SellerListingActionsHeader() {
  return <span className={styles.header}>Ações</span>;
}

interface SellerListingActionsProps extends SellerListingActionHandlers {
  listing: SellerListing;
}

export function SellerListingActions({ listing, ...handlers }: SellerListingActionsProps) {
  const actions = [EDIT, middleActionOf(listing), DELETE];
  return (
    <span className={styles.actions}>
      {actions.map(({ label, tone, run }) => (
        <button
          key={label}
          type="button"
          className={cn(styles.action, styles[tone])}
          aria-label={`${label} ${listing.card.name}`}
          onClick={() => handlers[run](listing)}
        >
          {label}
        </button>
      ))}
    </span>
  );
}
