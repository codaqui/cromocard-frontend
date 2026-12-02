import { Button } from '@/components/Button/Button';
import { FormError } from '@/components/FormError/FormError';
import { Icon } from '@/components/Icon/Icon';
import { Modal } from '@/components/Modal/Modal';

import { addressLinesOf } from '../../profile.format';
import { addressListTexts, removeAddressTexts as texts } from '../../profile.labels';
import type { UserAddress } from '../../users.types';
import styles from './RemoveAddressDialog.module.css';

interface RemoveAddressDialogProps {
  address: UserAddress;
  isSubmitting: boolean;
  errorMessage?: string;
  onConfirm: () => void;
  onClose: () => void;
}

function AttentionNote() {
  return (
    <div className={styles.attention} role="note">
      <strong className={styles.attentionTitle}>
        <Icon name="notifications" size={16} />
        {texts.attention}
      </strong>
      <p>{texts.warning}</p>
    </div>
  );
}

function AddressSummary({ address }: { address: UserAddress }) {
  const [street, city] = addressLinesOf(address);
  return (
    <div className={styles.summary}>
      <header className={styles.summaryHeader}>
        <strong className={styles.label}>
          <Icon name="domain" size={20} />
          {address.label}
        </strong>
        {address.isPrimary && <span className={styles.defaultTag}>{texts.defaultBadge}</span>}
      </header>
      <div className={styles.lines}>
        <p className={styles.street}>
          <Icon name="location" size={16} />
          {street}
        </p>
        <p className={styles.meta}>
          {city} • <span className={styles.zipCode}>CEP: {address.zipCode}</span> •{' '}
          <span className={styles.country}>{addressListTexts.country}</span>
        </p>
      </div>
      <AttentionNote />
    </div>
  );
}

function DialogFooter(props: RemoveAddressDialogProps) {
  return (
    <>
      <Button variant="secondary" onClick={props.onClose}>
        <Icon name="close" size={16} />
        {texts.cancel}
      </Button>
      <Button
        variant="danger"
        disabled={props.address.isPrimary || props.isSubmitting}
        onClick={props.onConfirm}
      >
        <Icon name="delete" size={16} />
        {texts.confirm}
      </Button>
    </>
  );
}

export function RemoveAddressDialog(props: RemoveAddressDialogProps) {
  return (
    <Modal
      open
      role="alertdialog"
      size="medium"
      icon="delete"
      eyebrow={texts.eyebrow}
      title={texts.title}
      subtitle={texts.description}
      onClose={props.onClose}
      footer={<DialogFooter {...props} />}
    >
      <AddressSummary address={props.address} />
      <FormError message={props.errorMessage} />
    </Modal>
  );
}
