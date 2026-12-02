import { type ChipOptions, priceRangeLabel } from '../../explore.chips';
import { exploreLabels } from '../../explore.labels';
import type { ExploreFilters as Filters, FilterOption } from '../../explore.types';
import { FilterSelect } from '../FilterSelect/FilterSelect';
import { PriceRangeFilter } from '../PriceRangeFilter/PriceRangeFilter';
import { SearchFilter } from '../SearchFilter/SearchFilter';
import { SellerFilter } from '../SellerFilter/SellerFilter';
import styles from './ExploreFilters.module.css';

interface ExploreFiltersProps {
  filters: Filters;
  options: ChipOptions;
  onChange: (filters: Filters) => void;
}

const withAll = (options: FilterOption[]) => [
  { value: '', label: exploreLabels.all },
  ...options.map(({ id, name }) => ({ value: id, label: name })),
];

const orUndefined = (value: string) => value || undefined;

function OptionFilters({ filters, options, onChange }: ExploreFiltersProps) {
  return (
    <>
      <FilterSelect
        label={exploreLabels.category}
        value={filters.categoryId ?? ''}
        options={withAll(options.categories)}
        onChange={(id) => onChange({ ...filters, categoryId: orUndefined(id) })}
      />
      <FilterSelect
        label={exploreLabels.condition}
        value={filters.conditionId ?? ''}
        options={withAll(options.conditions)}
        onChange={(id) => onChange({ ...filters, conditionId: orUndefined(id) })}
      />
    </>
  );
}

export function ExploreFilters(props: ExploreFiltersProps) {
  const { filters, onChange } = props;
  return (
    <div className={styles.filters}>
      <SearchFilter value={filters.q} onSearch={(q) => onChange({ ...filters, q })} />
      <OptionFilters {...props} />
      <PriceRangeFilter
        value={filters}
        summary={priceRangeLabel(filters)}
        onApply={(range) => onChange({ ...filters, ...range })}
      />
      <SellerFilter
        sellerName={filters.sellerId ? filters.sellerName : undefined}
        onSelect={(seller) => onChange({ ...filters, ...seller })}
      />
    </div>
  );
}
