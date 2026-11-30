import { cn } from '@/utils/cn';

import styles from './PillGroup.module.css';

export interface PillOption<TId extends string> {
  id: TId;
  label: string;
}

interface PillGroupProps<TId extends string> {
  label: string;
  options: PillOption<TId>[];
  selectedId: TId;
  onSelect: (id: TId) => void;
}

export function PillGroup<TId extends string>({
  label,
  options,
  selectedId,
  onSelect,
}: PillGroupProps<TId>) {
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {options.map(({ id, label: optionLabel }) => (
        <button
          key={id || 'all'}
          type="button"
          aria-pressed={id === selectedId}
          className={cn(styles.pill, id === selectedId && styles.selected)}
          onClick={() => onSelect(id)}
        >
          {optionLabel}
        </button>
      ))}
    </div>
  );
}
