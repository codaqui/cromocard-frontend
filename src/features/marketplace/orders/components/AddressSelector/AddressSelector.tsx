import { addressLineOf } from '../../checkout.format';
import { checkoutTexts as texts } from '../../checkout.labels';
import type { Address } from '../../checkout.types';
import choice from '../choice.module.css';
import styles from './AddressSelector.module.css';

interface AddressSelectorProps {
  addresses: Address[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
}

function AddressChoice({
  address,
  checked,
  onSelect,
}: {
  address: Address;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <label className={choice.choice}>
      <input
        type="radio"
        name="endereco"
        className={choice.radio}
        checked={checked}
        onChange={onSelect}
      />
      <span className={choice.text}>
        <span className={choice.name}>{address.label}</span>
        <span className={choice.detail}>{addressLineOf(address)}</span>
      </span>
    </label>
  );
}

export function AddressSelector({ addresses, selectedId, onSelect, onAdd }: AddressSelectorProps) {
  return (
    <>
      {addresses.length === 0 && <p className={styles.empty}>{texts.noAddress}</p>}
      <fieldset className={choice.list} aria-label={texts.address}>
        {addresses.map((address) => (
          <AddressChoice
            key={address.id}
            address={address}
            checked={address.id === selectedId}
            onSelect={() => onSelect(address.id)}
          />
        ))}
      </fieldset>
      <button type="button" className={styles.add} onClick={onAdd}>
        {texts.newAddress}
      </button>
    </>
  );
}
