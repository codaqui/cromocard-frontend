import type { ReactNode } from 'react';

import { Button, type ButtonVariant } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { Modal } from '@/components/Modal/Modal';
import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import { sellerListingStatusOf } from '../../listings.labels';
import type { SellerListing } from '../../listings.types';
import { ListingTag } from '../ListingTag/ListingTag';
import styles from './ListingActionDialog.module.css';

type DialogTone = 'danger' | 'warning';

export interface ListingActionDialogProps {
  listing: SellerListing;
  title: string;
  subtitle: string;
  tone: DialogTone;
  badge: ReactNode;
  confirm: { label: string; icon: IconName; variant: ButtonVariant };
  canConfirm?: boolean;
  isConfirming: boolean;
  error?: string;
  children?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

function ListingCard({ listing }: { listing: SellerListing }) {
  const { label, tone } = sellerListingStatusOf(listing);
  const details = [
    listing.card.album?.title,
    listing.condition?.name,
    formatReaisWithCents(listing.price),
  ];
  return (
    <div className={styles.card}>
      {listing.card.frontImageUrl ? (
        <img className={styles.image} src={listing.card.frontImageUrl} alt="" />
      ) : (
        <span className={styles.image} aria-hidden="true" />
      )}
      <span className={styles.cardText}>
        <strong className={styles.name}>{listing.card.name}</strong>
        <span className={styles.details}>{details.filter(Boolean).join(' • ')}</span>
        <ListingTag tone={tone}>{label}</ListingTag>
      </span>
    </div>
  );
}

function DialogActions(props: ListingActionDialogProps) {
  const { confirm, isConfirming, canConfirm = true } = props;
  return (
    <div className={styles.footer}>
      <Button variant="secondary" disabled={isConfirming} onClick={props.onCancel}>
        Cancelar
      </Button>
      <Button
        variant={confirm.variant}
        className={cn(confirm.variant === 'danger' && styles.dangerAction)}
        disabled={isConfirming || !canConfirm}
        aria-busy={isConfirming}
        onClick={props.onConfirm}
      >
        <Icon name={confirm.icon} size={16} />
        {isConfirming ? 'Aguarde…' : confirm.label}
      </Button>
    </div>
  );
}

const DIALOG_LOOK = { role: 'alertdialog', size: 'narrow', variant: 'dense' } as const;

export function ListingActionDialog(props: ListingActionDialogProps) {
  return (
    <Modal
      open
      {...DIALOG_LOOK}
      title={props.title}
      subtitle={props.subtitle}
      icon={<span className={cn(styles.badge, styles[props.tone])}>{props.badge}</span>}
      dismissible={!props.isConfirming}
      onClose={props.onCancel}
      footer={<DialogActions {...props} />}
    >
      <div className={styles.body}>
        <ListingCard listing={props.listing} />
        {props.children}
        {props.error && (
          <p className={styles.error} role="alert">
            {props.error}
          </p>
        )}
      </div>
    </Modal>
  );
}
