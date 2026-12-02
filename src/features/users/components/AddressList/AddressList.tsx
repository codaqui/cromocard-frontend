import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';

import { addressListTexts as texts } from '../../profile.labels';
import type { UserAddress } from '../../users.types';
import { type AddressActions, AddressCard } from '../AddressCard/AddressCard';
import styles from './AddressList.module.css';

interface AddressListProps extends AddressActions {
  addresses: UserAddress[] | undefined;
  isLoading: boolean;
  isError: boolean;
  isBusy: boolean;
  onAdd: () => void;
}

function AddressItems(props: AddressListProps) {
  const { addresses, isBusy, onEdit, onRemove, onMakePrimary } = props;
  if (props.isLoading) return <LoadingState />;
  if (props.isError) return <ErrorState title={texts.loadError} message="" />;
  if (!addresses?.length) return <EmptyState title={texts.empty} />;
  return (
    <ul className={styles.grid}>
      {addresses.map((address) => (
        <AddressCard key={address.id} {...{ address, isBusy, onEdit, onRemove, onMakePrimary }} />
      ))}
    </ul>
  );
}

export function AddressList(props: AddressListProps) {
  return (
    <section className={styles.section} aria-labelledby="enderecos-de-entrega">
      <header className={styles.header}>
        <div>
          <h2 id="enderecos-de-entrega" className={styles.title}>
            <Icon name="localShipping" size={22} />
            {texts.title}
          </h2>
          <p className={styles.description}>{texts.description}</p>
        </div>
        <button type="button" className={styles.add} onClick={props.onAdd}>
          <Icon name="location" size={16} />
          {texts.add}
        </button>
      </header>
      <AddressItems {...props} />
    </section>
  );
}
