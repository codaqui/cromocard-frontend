import { type FormEvent, useState } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { FilterSelect } from '@/features/public';

import { searchLabels } from '../../search.labels';
import { isSearchTerm } from '../../search.search-params';
import type { CatalogFilters, FilterOption } from '../../search.types';
import styles from './CatalogCardFilters.module.css';

export interface CatalogFilterOptions {
  albums: FilterOption[];
  categories: FilterOption[];
  rarities: FilterOption[];
  languages: FilterOption[];
}

type SelectKey = keyof Omit<CatalogFilters, 'q'>;

interface CatalogCardFiltersProps {
  filters: CatalogFilters;
  options: CatalogFilterOptions;
  onChange: (filters: CatalogFilters) => void;
}

const { catalog } = searchLabels;

const selects: {
  key: SelectKey;
  option: keyof CatalogFilterOptions;
  label: string;
  all: string;
}[] = [
  { key: 'albumId', option: 'albums', label: catalog.album, all: catalog.all },
  { key: 'categoryId', option: 'categories', label: catalog.category, all: catalog.all },
  { key: 'rarityId', option: 'rarities', label: catalog.rarity, all: catalog.all },
  { key: 'languageId', option: 'languages', label: catalog.language, all: catalog.allLanguages },
];

function TermField({ filters, onChange }: Omit<CatalogCardFiltersProps, 'options'>) {
  const [text, setText] = useState(filters.q ?? '');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (isSearchTerm(text)) onChange({ ...filters, q: text.trim() });
  };
  return (
    <form role="search" className={styles.search} onSubmit={submit}>
      <Icon name="search" size={16} />
      <input
        type="search"
        className={styles.input}
        aria-label={catalog.search}
        placeholder={catalog.search}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </form>
  );
}

export function CatalogCardFilters({ filters, options, onChange }: CatalogCardFiltersProps) {
  return (
    <section className={styles.panel} aria-label={catalog.filters}>
      <TermField filters={filters} onChange={onChange} />
      {selects.map(({ key, option, label, all }) => (
        <FilterSelect
          key={key}
          label={label}
          value={filters[key] ?? ''}
          options={[{ value: '', label: all }, ...options[option]]}
          onChange={(value) => onChange({ ...filters, [key]: value || undefined })}
        />
      ))}
    </section>
  );
}
