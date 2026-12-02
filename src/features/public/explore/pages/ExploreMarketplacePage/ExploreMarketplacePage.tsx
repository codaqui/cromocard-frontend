import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { PageIntro } from '@/components/PageIntro/PageIntro';

import { ExplorePanel } from '../../components/ExplorePanel/ExplorePanel';
import { type EmptyResults, ListingResults } from '../../components/ListingResults/ListingResults';
import { clearedFilters } from '../../explore.chips';
import { exploreLabels } from '../../explore.labels';
import { useCardConditions, useDefaultCategories, useExploreListings } from '../../explore.queries';
import type { ExploreFilters } from '../../explore.types';
import { useExploreFilters } from '../../hooks/useExploreFilters';
import styles from './ExploreMarketplacePage.module.css';

const SELLER_WITHOUT_LISTINGS: EmptyResults = {
  title: exploreLabels.sellerWithoutListings,
  message: exploreLabels.sellerWithoutListingsHint,
};

interface ResultsProps {
  filters: ExploreFilters;
  query: ReturnType<typeof useExploreListings>;
  onChange: (filters: ExploreFilters) => void;
}

function Results({ filters, query, onChange }: ResultsProps) {
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  if (isPending) return <LoadingState />;
  if (isError) return <ErrorState message={exploreLabels.error} />;
  return (
    <ListingResults
      listings={data.pages.flatMap((page) => page.data)}
      loadMore={{
        hasMore: hasNextPage,
        isLoading: isFetchingNextPage,
        onLoadMore: () => void fetchNextPage(),
      }}
      onClearFilters={() => onChange(clearedFilters(filters))}
      empty={filters.sellerId ? SELLER_WITHOUT_LISTINGS : undefined}
    />
  );
}

export function ExploreMarketplacePage() {
  const { filters, setFilters } = useExploreFilters();
  const query = useExploreListings(filters);
  const options = {
    categories: useDefaultCategories().data ?? [],
    conditions: useCardConditions().data ?? [],
  };
  return (
    <div className={styles.page}>
      <PageIntro
        eyebrow={exploreLabels.eyebrow}
        title={exploreLabels.title}
        description={exploreLabels.description}
      />
      <ExplorePanel
        filters={filters}
        options={options}
        total={query.data?.pages[0]?.meta.total}
        onChange={setFilters}
      />
      <Results filters={filters} query={query} onChange={setFilters} />
    </div>
  );
}
