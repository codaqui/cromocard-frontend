import { Link } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { paths } from '@/routes/paths';

import { searchLabels } from '../../search.labels';
import { useCatalogCards, useCatalogFilterOptions } from '../../search.queries';
import type { CatalogFilters } from '../../search.types';
import { CatalogCardFilters } from '../CatalogCardFilters/CatalogCardFilters';
import { CatalogCardResult } from '../CatalogCardResult/CatalogCardResult';
import { ResultsGrid } from '../ResultsGrid/ResultsGrid';
import styles from './CatalogCardsTab.module.css';

interface CatalogCardsTabProps {
  filters: CatalogFilters;
  onChange: (filters: CatalogFilters) => void;
}

const { catalog } = searchLabels;

function NoCards() {
  return (
    <EmptyState className={styles.empty} title={catalog.empty}>
      <p className={styles.request}>
        {catalog.notFound}{' '}
        <Link className={styles.requestLink} to={paths.cardRequest}>
          {catalog.requestCard}
        </Link>
      </p>
    </EmptyState>
  );
}

function CardResults({ query }: { query: ReturnType<typeof useCatalogCards> }) {
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  if (isPending) return <LoadingState message={searchLabels.loading} />;
  if (isError) return <ErrorState message={searchLabels.error} />;
  const cards = data.pages.flatMap((page) => page.data);
  if (cards.length === 0) return <NoCards />;
  return (
    <ResultsGrid
      label={searchLabels.sections.listings}
      items={cards}
      keyOf={(card) => card.id}
      renderItem={(card) => <CatalogCardResult card={card} />}
      loadMore={{
        hasMore: hasNextPage,
        isLoading: isFetchingNextPage,
        onLoadMore: () => void fetchNextPage(),
      }}
    />
  );
}

export function CatalogCardsTab({ filters, onChange }: CatalogCardsTabProps) {
  const options = useCatalogFilterOptions();
  return (
    <div className={styles.tab}>
      <CatalogCardFilters filters={filters} options={options} onChange={onChange} />
      <CardResults query={useCatalogCards(filters)} />
    </div>
  );
}
