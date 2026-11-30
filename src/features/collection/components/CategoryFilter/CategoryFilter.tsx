import { FilterPills } from '@/components/FilterPills/FilterPills';

import { collectionLabels } from '../../collection.labels';
import type { NamedRef } from '../../collection.types';

interface CategoryFilterProps {
  categories: NamedRef[];
  selectedId?: string;
  onSelect: (categoryId?: string) => void;
}

const ALL_CATEGORIES_ID = 'all';
const ALL = { id: ALL_CATEGORIES_ID, label: collectionLabels.allCategories };

export function CategoryFilter({
  categories,
  selectedId = ALL_CATEGORIES_ID,
  onSelect,
}: CategoryFilterProps) {
  const items = [ALL, ...categories.map(({ id, name }) => ({ id, label: name }))];

  return (
    <FilterPills
      label="Filtrar por categoria"
      items={items}
      active={selectedId}
      onChange={(id) => onSelect(id === ALL_CATEGORIES_ID ? undefined : id)}
      variant="rounded"
    />
  );
}
