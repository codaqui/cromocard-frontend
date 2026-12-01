import { Icon } from '@/components/Icon/Icon';

import type { ChipKey, ExploreChip } from '../../explore.chips';
import { exploreLabels } from '../../explore.labels';
import styles from './FilterChips.module.css';

interface FilterChipsProps {
  chips: ExploreChip[];
  onRemove: (key: ChipKey) => void;
  onClearAll: () => void;
}

export function FilterChips({ chips, onRemove, onClearAll }: FilterChipsProps) {
  if (chips.length === 0) return null;
  return (
    <ul className={styles.chips}>
      {chips.map(({ key, label }) => (
        <li key={key} className={styles.chip}>
          {label}
          <button
            type="button"
            className={styles.remove}
            aria-label={exploreLabels.removeFilter(label)}
            onClick={() => onRemove(key)}
          >
            <Icon name="close" size={14} />
          </button>
        </li>
      ))}
      <li>
        <button type="button" className={styles.clear} onClick={onClearAll}>
          {exploreLabels.clearFilters}
        </button>
      </li>
    </ul>
  );
}
