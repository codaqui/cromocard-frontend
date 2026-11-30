import {
  type ChipKey,
  type ChipOptions,
  chipsOf,
  clearedFilters,
  withoutChip,
} from '../../explore.chips';
import { exploreLabels } from '../../explore.labels';
import type { ExploreFilters as Filters, ExploreSort } from '../../explore.types';
import { ExploreFilters } from '../ExploreFilters/ExploreFilters';
import { FilterChips } from '../FilterChips/FilterChips';
import { FilterSelect } from '../FilterSelect/FilterSelect';
import styles from './ExplorePanel.module.css';

interface ExplorePanelProps {
  filters: Filters;
  options: ChipOptions;
  total?: number;
  onChange: (filters: Filters) => void;
}

const sortOptions = (Object.keys(exploreLabels.sorts) as ExploreSort[]).map((value) => ({
  value,
  label: exploreLabels.sorts[value],
}));

function SortControl({ filters, total, onChange }: Omit<ExplorePanelProps, 'options'>) {
  return (
    <div className={styles.sort}>
      {total !== undefined && (
        <p className={styles.total} aria-live="polite">
          {exploreLabels.total(total)}
        </p>
      )}
      <FilterSelect
        label={exploreLabels.sort}
        value={filters.sort}
        options={sortOptions}
        onChange={(sort) => onChange({ ...filters, sort: sort as ExploreSort })}
      />
    </div>
  );
}

export function ExplorePanel({ filters, options, total, onChange }: ExplorePanelProps) {
  const remove = (key: ChipKey) => onChange(withoutChip(filters, key));
  return (
    <section className={styles.panel} aria-label="Filtros">
      <ExploreFilters filters={filters} options={options} onChange={onChange} />
      <div className={styles.summary}>
        <FilterChips
          chips={chipsOf(filters, options)}
          onRemove={remove}
          onClearAll={() => onChange(clearedFilters(filters))}
        />
        <SortControl filters={filters} total={total} onChange={onChange} />
      </div>
    </section>
  );
}
