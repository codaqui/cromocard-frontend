import { useId } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';

import type { NamedOption } from '../../customer-requests.types';
import styles from './FranchisePicker.module.css';

interface FranchisePickerProps {
  label: string;
  categories: NamedOption[];
  value: string;
  /** A franquia do álbum escolhido: fica marcada e as outras, travadas (CCD023, R12). */
  locked: NamedOption | null;
  onChoose: (franchise: NamedOption) => void;
  error?: string;
}

/** A franquia do álbum entra na lista mesmo quando não é uma categoria padrão. */
const choicesOf = (categories: NamedOption[], locked: NamedOption | null) =>
  locked && !categories.some(({ id }) => id === locked.id) ? [locked, ...categories] : categories;

export function FranchisePicker(picker: FranchisePickerProps) {
  const labelId = useId();
  const errorId = useId();

  return (
    <div className={styles.field}>
      <span id={labelId} className={styles.label}>
        {picker.label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={picker.error ? errorId : undefined}
        className={styles.options}
      >
        {choicesOf(picker.categories, picker.locked).map((franchise) => (
          <FranchiseOption key={franchise.id} franchise={franchise} picker={picker} />
        ))}
      </div>
      <FieldError id={errorId} message={picker.error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} className={styles.error}>
      {message}
    </span>
  );
}

function FranchiseOption({
  franchise,
  picker,
}: {
  franchise: NamedOption;
  picker: FranchisePickerProps;
}) {
  const checked = picker.value === franchise.id;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={picker.locked !== null}
      className={cn(styles.option, checked && styles.checked)}
      onClick={() => picker.onChoose(franchise)}
    >
      <Icon name="category" size={16} />
      {franchise.name}
    </button>
  );
}
