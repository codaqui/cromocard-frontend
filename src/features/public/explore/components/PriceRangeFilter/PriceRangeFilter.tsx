import { type FormEvent, type KeyboardEvent, useId, useState } from 'react';

import { Button } from '@/components/Button/Button';

import { exploreLabels } from '../../explore.labels';
import styles from './PriceRangeFilter.module.css';

export interface PriceRange {
  minPrice?: string;
  maxPrice?: string;
}

interface PriceRangeFilterProps {
  value: PriceRange;
  summary?: string;
  onApply: (range: PriceRange) => void;
}

const MIN_GREATER_THAN_MAX = 'O preço mínimo não pode passar do máximo.';

const priceOf = (text: string) => {
  const normalized = text.trim().replace(',', '.');
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? normalized : undefined;
};

function rangeError({ minPrice, maxPrice }: PriceRange): string | undefined {
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) return MIN_GREATER_THAN_MAX;
  return undefined;
}

interface PriceFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function PriceField({ label, value, onChange }: PriceFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        inputMode="decimal"
        className={styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

interface PricePanelProps {
  value: PriceRange;
  onApply: (range: PriceRange) => void;
}

function PricePanel({ value, onApply }: PricePanelProps) {
  const [min, setMin] = useState(value.minPrice ?? '');
  const [max, setMax] = useState(value.maxPrice ?? '');
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const range = { minPrice: priceOf(min), maxPrice: priceOf(max) };
    const problem = rangeError(range);
    setError(problem);
    if (!problem) onApply(range);
  };

  return (
    <form className={styles.panel} onSubmit={submit}>
      <PriceField label={exploreLabels.priceFrom} value={min} onChange={setMin} />
      <PriceField label={exploreLabels.priceTo} value={max} onChange={setMax} />
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <Button type="submit">{exploreLabels.applyPrice}</Button>
    </form>
  );
}

export function PriceRangeFilter({ value, summary, onApply }: PriceRangeFilterProps) {
  const [open, setOpen] = useState(false);
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') setOpen(false);
  };
  const apply = (range: PriceRange) => {
    setOpen(false);
    onApply(range);
  };

  return (
    <div className={styles.wrapper} onKeyDown={closeOnEscape}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.label}>{exploreLabels.price}</span>
        <span className={styles.value}>{summary ?? exploreLabels.anyPrice}</span>
      </button>
      {open && <PricePanel value={value} onApply={apply} />}
    </div>
  );
}
