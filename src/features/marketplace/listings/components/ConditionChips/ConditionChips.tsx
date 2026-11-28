import { useId } from 'react';

import { Button } from '@/components/Button/Button';
import { cn } from '@/utils/cn';

import type { CardCondition, ConditionOptions } from '../../listings.types';
import styles from './ConditionChips.module.css';

interface ConditionChipsProps {
  options: ConditionOptions;
  value: string;
  onChange: (conditionId: string) => void;
  error?: string;
}

type ChipSelection = Pick<ConditionChipsProps, 'value' | 'onChange'>;

function Chip({ condition, value, onChange }: ChipSelection & { condition: CardCondition }) {
  const selected = condition.id === value;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={cn(styles.chip, selected && styles.selected)}
      onClick={() => onChange(condition.id)}
    >
      {condition.name}
    </button>
  );
}

function ConditionsUnavailable({ options }: Pick<ConditionChipsProps, 'options'>) {
  if (options.status === 'loading') {
    return <span className={styles.status}>Carregando as condições…</span>;
  }
  return (
    <span className={styles.status} role="alert">
      Não foi possível carregar as condições.
      <Button variant="secondary" onClick={options.retry}>
        Tentar de novo
      </Button>
    </span>
  );
}

export function ConditionChips({ options, error, ...selection }: ConditionChipsProps) {
  const labelId = useId();

  return (
    <div className={styles.field}>
      <span id={labelId} className={styles.label}>
        Condição
      </span>
      {options.status === 'ready' ? (
        <div role="radiogroup" aria-labelledby={labelId} className={styles.chips}>
          {options.items.map((condition) => (
            <Chip key={condition.id} condition={condition} {...selection} />
          ))}
        </div>
      ) : (
        <ConditionsUnavailable options={options} />
      )}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
