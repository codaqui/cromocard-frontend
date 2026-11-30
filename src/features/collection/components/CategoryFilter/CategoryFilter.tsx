import { collectionLabels } from '../../collection.labels';
import type { NamedRef } from '../../collection.types';
import { PillGroup } from '../PillGroup/PillGroup';

interface CategoryFilterProps {
  categories: NamedRef[];
  selectedId?: string;
  onSelect: (categoryId?: string) => void;
}

const ALL = { id: '', label: collectionLabels.allCategories };

export function CategoryFilter({ categories, selectedId = '', onSelect }: CategoryFilterProps) {
  const options = [ALL, ...categories.map(({ id, name }) => ({ id, label: name }))];

  return (
    <PillGroup
      label="Filtrar por categoria"
      options={options}
      selectedId={selectedId}
      onSelect={(id) => onSelect(id || undefined)}
    />
  );
}
