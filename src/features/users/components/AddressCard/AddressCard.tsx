import { useId } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { VisuallyHidden } from '@/components/VisuallyHidden/VisuallyHidden';

import { addressLinesOf } from '../../profile.format';
import { addressListTexts as texts } from '../../profile.labels';
import type { UserAddress } from '../../users.types';
import styles from './AddressCard.module.css';

export interface AddressActions {
  onEdit: (address: UserAddress) => void;
  onRemove: (address: UserAddress) => void;
  onMakePrimary: (address: UserAddress) => void;
}

interface AddressCardProps extends AddressActions {
  address: UserAddress;
  isBusy: boolean;
}

function AddressTag({ isPrimary }: { isPrimary: boolean }) {
  return isPrimary ? (
    <span className={styles.primaryTag}>{texts.primary}</span>
  ) : (
    <span className={styles.secondaryTag}>{texts.secondary}</span>
  );
}

function AddressText({ address }: { address: UserAddress }) {
  return (
    <div className={styles.text}>
      <h3 className={styles.label}>{address.label}</h3>
      {addressLinesOf(address).map((line) => (
        <p key={line}>{line}</p>
      ))}
      <p>
        CEP: {address.zipCode} • {texts.country}
      </p>
    </div>
  );
}

function RemoveButton({ address, onRemove }: Pick<AddressCardProps, 'address' | 'onRemove'>) {
  const hintId = useId();
  return (
    <>
      <button
        type="button"
        className={styles.iconButton}
        aria-label={texts.remove(address.label)}
        aria-describedby={address.isPrimary ? hintId : undefined}
        title={address.isPrimary ? texts.primaryLocked : undefined}
        disabled={address.isPrimary}
        onClick={() => onRemove(address)}
      >
        <Icon name="delete" size={16} />
      </button>
      {address.isPrimary && (
        <VisuallyHidden>
          <span id={hintId}>{texts.primaryLocked}</span>
        </VisuallyHidden>
      )}
    </>
  );
}

function MakePrimaryButton({ address, isBusy, onMakePrimary }: AddressCardProps) {
  return (
    <button
      type="button"
      className={styles.makePrimary}
      disabled={isBusy}
      onClick={() => onMakePrimary(address)}
    >
      <Icon name="checkCircleOutline" size={14} />
      {texts.makePrimary}
    </button>
  );
}

function CardFooter(props: AddressCardProps) {
  const { address } = props;
  return (
    <footer className={styles.footer}>
      {!address.isPrimary && <MakePrimaryButton {...props} />}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={texts.edit(address.label)}
          onClick={() => props.onEdit(address)}
        >
          <Icon name="edit" size={16} />
        </button>
        <RemoveButton address={address} onRemove={props.onRemove} />
      </div>
    </footer>
  );
}

export function AddressCard(props: AddressCardProps) {
  const { address } = props;
  return (
    <li className={styles.card} data-primary={address.isPrimary}>
      <AddressTag isPrimary={address.isPrimary} />
      <AddressText address={address} />
      <CardFooter {...props} />
    </li>
  );
}
