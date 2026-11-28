import { cn } from '@/utils/cn';

import { collectionLabels } from '../../collection.labels';
import type { NamedRef } from '../../collection.types';
import styles from './CategoryFilter.module.css';

interface CategoryFilterProps {
  categories: NamedRef[];
  selectedId?: string;
  onSelect: (categoryId?: string) => void;
}

const ALL: NamedRef = { id: '', name: collectionLabels.allCategories };

export function CategoryFilter({ categories, selectedId = '', onSelect }: CategoryFilterProps) {
  return (
    <div className={styles.filter} role="group" aria-label="Filtrar por categoria">
      {[ALL, ...categories].map(({ id, name }) => (
        <button
          key={id || 'all'}
          type="button"
          aria-pressed={id === selectedId}
          className={cn(styles.option, id === selectedId && styles.selected)}
          onClick={() => onSelect(id || undefined)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
