import { Button } from '@/components/Button/Button';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ListingCard } from '@/components/ListingCard/ListingCard';
import type { PublicListing } from '@/types/public-listing';

import { exploreLabels } from '../../explore.labels';
import styles from './ListingResults.module.css';

interface LoadMore {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
}

interface ListingResultsProps {
  listings: PublicListing[];
  loadMore: LoadMore;
  onClearFilters: () => void;
  emptyMessage?: string;
}

function NoListings({
  onClearFilters,
  emptyMessage = exploreLabels.emptyMessage,
}: Pick<ListingResultsProps, 'onClearFilters' | 'emptyMessage'>) {
  return (
    <EmptyState className={styles.empty} title={exploreLabels.emptyTitle} message={emptyMessage}>
      <Button variant="secondary" onClick={onClearFilters}>
        {exploreLabels.clearFilters}
      </Button>
    </EmptyState>
  );
}

function LoadMoreButton({ hasMore, isLoading, onLoadMore }: LoadMore) {
  if (!hasMore) return null;
  return (
    <Button variant="secondary" className={styles.more} disabled={isLoading} onClick={onLoadMore}>
      {isLoading ? exploreLabels.loadingMore : exploreLabels.loadMore}
    </Button>
  );
}

export function ListingResults({ listings, loadMore, ...empty }: ListingResultsProps) {
  if (listings.length === 0) return <NoListings {...empty} />;
  return (
    <>
      <ul className={styles.grid}>
        {listings.map((listing) => (
          <li key={listing.id}>
            <ListingCard listing={listing} />
          </li>
        ))}
      </ul>
      <LoadMoreButton {...loadMore} />
    </>
  );
}
