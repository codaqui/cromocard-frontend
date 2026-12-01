import { EmptyState } from '@/components/EmptyState/EmptyState';
import { FilterPills } from '@/components/FilterPills/FilterPills';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Pagination } from '@/components/Pagination/Pagination';
import { Select } from '@/components/Select/Select';
import { TextField } from '@/components/TextField/TextField';
import { useAuth } from '@/hooks/useAuth';

import {
  collectionCardsTabs,
  collectionLabels,
  statusFilterLabel,
  tabLabelOf,
} from '../../collection.labels';
import { useCollectionCards } from '../../collection.queries';
import type { CardStatusCounts, CollectionCardItem } from '../../collection.types';
import { useCollectionCardsFilters } from '../../hooks/useCollectionCardsFilters';
import { CategoryFilter } from '../CategoryFilter/CategoryFilter';
import { CollectionCardTile } from '../CollectionCardTile/CollectionCardTile';
import styles from './CollectionCardsGrid.module.css';

const EMPTY_COUNTS: CardStatusCounts = { all: 0, owned: 0, missing: 0, duplicateCards: 0 };
const SORT_BY_VALUE = 'value_desc';
const SORT_OPTIONS = [{ value: SORT_BY_VALUE, label: collectionLabels.sortByValue }];
const SEARCH_MAX_LENGTH = 160;

interface CardsListProps {
  cards: CollectionCardItem[];
  canAnnounce: boolean;
}

function CardsList({ cards, canAnnounce }: CardsListProps) {
  if (cards.length === 0) return <EmptyState title={collectionLabels.noCardsFound} />;
  return (
    <div className={styles.grid}>
      {cards.map((card) => (
        <CollectionCardTile key={card.cardId} card={card} canAnnounce={canAnnounce} />
      ))}
    </div>
  );
}

function GridToolbar({ search, onSearch }: { search: string; onSearch: (term: string) => void }) {
  return (
    <div className={styles.controls}>
      <TextField
        label={collectionLabels.searchPlaceholder}
        hideLabel
        icon="search"
        type="search"
        maxLength={SEARCH_MAX_LENGTH}
        placeholder={collectionLabels.searchPlaceholder}
        className={styles.field}
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      <Select
        label="Ordenar"
        hideLabel
        options={SORT_OPTIONS}
        defaultValue={SORT_BY_VALUE}
        className={styles.field}
      />
    </div>
  );
}

type Filters = ReturnType<typeof useCollectionCardsFilters>;
type CardsQuery = ReturnType<typeof useCollectionCards>;

function CardsPanel({ filters, query }: { filters: Filters; query: CardsQuery }) {
  const { data, isPending, isError, error } = query;
  const { user } = useAuth();

  return (
    <>
      <CategoryFilter
        categories={data?.meta.categories ?? []}
        selectedId={filters.categoryId}
        onSelect={filters.selectCategory}
      />
      {isPending && <LoadingState />}
      {isError && <ErrorState message={error.message} />}
      {data && <CardsList cards={data.data} canAnnounce={user?.role === 'SELLER'} />}
      {data && data.meta.totalPages > 1 && (
        <Pagination
          page={data.meta.page}
          totalPages={data.meta.totalPages}
          onPageChange={filters.setPage}
        />
      )}
    </>
  );
}

export function CollectionCardsGrid() {
  const filters = useCollectionCardsFilters();
  const query = useCollectionCards(filters.params);
  const counts = query.data?.meta.counts ?? EMPTY_COUNTS;
  const tabs = collectionCardsTabs.map((id) => ({ id, label: tabLabelOf(id, counts) }));

  return (
    <section className={styles.section} aria-label="Cartas da coleção">
      <div className={styles.toolbar}>
        <FilterPills
          label={statusFilterLabel}
          items={tabs}
          active={filters.tab}
          onChange={filters.selectTab}
          variant="rounded"
        />
        <GridToolbar search={filters.search} onSearch={filters.changeSearch} />
      </div>
      <CardsPanel filters={filters} query={query} />
    </section>
  );
}
