import { LoadingState } from '@/components/LoadingState/LoadingState';
import { toApiError } from '@/lib/api-error';

import { formatReaisWithCents } from '@/utils/formatReais';

import { deliveryTextOf, shippingNameOf } from '../../checkout.format';
import { checkoutTexts as texts } from '../../checkout.labels';
import type { ShippingOption } from '../../checkout.types';
import choice from '../choice.module.css';
import styles from './ShippingOptions.module.css';

export interface QuotesState {
  isLoading: boolean;
  error: unknown;
  options: ShippingOption[] | undefined;
}

interface ShippingOptionsProps {
  quotes: QuotesState;
  zipCode: string | null;
  selectedId: string | null;
  onSelect: (serviceId: string) => void;
}

function QuoteNotice({ error, zipCode }: { error: unknown; zipCode: string }) {
  const { code } = toApiError(error);
  if (code === 'NO_SHIPPING_AVAILABLE') {
    return (
      <div className={styles.notice} role="alert">
        <p className={styles.noticeTitle}>{texts.noShipping(zipCode)}</p>
        <p className={styles.noticeText}>{texts.noShippingHint}</p>
      </div>
    );
  }
  const message =
    code === 'SELLER_WITHOUT_ADDRESS' ? texts.sellerWithoutAddress : texts.shippingError;
  return (
    <p className={styles.notice} role="alert">
      {message}
    </p>
  );
}

interface ShippingChoiceProps {
  option: ShippingOption;
  checked: boolean;
  onSelect: () => void;
}

function ShippingChoice({ option, checked, onSelect }: ShippingChoiceProps) {
  return (
    <label className={choice.choice}>
      <input
        type="radio"
        name="frete"
        className={choice.radio}
        checked={checked}
        onChange={onSelect}
      />
      <span className={choice.text}>
        <span className={choice.name}>{shippingNameOf(option)}</span>
        <span className={choice.detail}>{deliveryTextOf(option)}</span>
      </span>
      <span className={choice.price}>{formatReaisWithCents(option.price)}</span>
    </label>
  );
}

type OptionListProps = Pick<ShippingOptionsProps, 'selectedId' | 'onSelect'> & {
  options: ShippingOption[];
};

function OptionList({ options, selectedId, onSelect }: OptionListProps) {
  return (
    <fieldset className={choice.list} aria-label={texts.shipping}>
      {options.map((option) => (
        <ShippingChoice
          key={option.serviceId}
          option={option}
          checked={option.serviceId === selectedId}
          onSelect={() => onSelect(option.serviceId)}
        />
      ))}
    </fieldset>
  );
}

export function ShippingOptions({ quotes, zipCode, selectedId, onSelect }: ShippingOptionsProps) {
  if (zipCode === null) return <p className={styles.muted}>{texts.noAddress}</p>;
  if (quotes.isLoading) return <LoadingState message={texts.quoting} />;
  if (quotes.error) return <QuoteNotice error={quotes.error} zipCode={zipCode} />;
  return <OptionList options={quotes.options ?? []} selectedId={selectedId} onSelect={onSelect} />;
}
