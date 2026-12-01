import type { ReactNode } from 'react';

import { Button } from '@/components/Button/Button';
import { cn } from '@/utils/cn';

import { searchLabels } from '../../search.labels';
import styles from './ResultsGrid.module.css';

export interface LoadMore {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
}

interface ResultsGridProps<T> {
  label: string;
  items: T[];
  keyOf: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  columns?: 2 | 4;
  loadMore?: LoadMore;
}

function LoadMoreButton({ hasMore, isLoading, onLoadMore }: LoadMore) {
  if (!hasMore) return null;
  return (
    <Button variant="secondary" className={styles.more} disabled={isLoading} onClick={onLoadMore}>
      {isLoading ? searchLabels.loadingMore : searchLabels.loadMore}
    </Button>
  );
}

export function ResultsGrid<T>({
  label,
  items,
  keyOf,
  renderItem,
  columns = 4,
  loadMore,
}: ResultsGridProps<T>) {
  return (
    <>
      <ul className={cn(styles.grid, columns === 2 && styles.two)} aria-label={label}>
        {items.map((item) => (
          <li key={keyOf(item)}>{renderItem(item)}</li>
        ))}
      </ul>
      {loadMore && <LoadMoreButton {...loadMore} />}
    </>
  );
}
