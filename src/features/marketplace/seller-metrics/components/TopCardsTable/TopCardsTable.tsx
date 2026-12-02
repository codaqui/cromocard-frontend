import { useId, useState } from 'react';

import { Button } from '@/components/Button/Button';
import { DataTable, type DataTableColumn } from '@/components/DataTable/DataTable';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Select } from '@/components/Select/Select';
import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import {
  TOP_CARDS_TEXT,
  topCardsEmptyMessage,
  topCardsSortOptions,
  unitsSoldLabel,
} from '../../seller-metrics.labels';
import { useTopCards } from '../../seller-metrics.queries';
import type { SellerPeriodQuery, TopCard, TopCardsSort } from '../../seller-metrics.types';
import styles from './TopCardsTable.module.css';

function RankedCardCell({ position, card }: TopCard) {
  const title = card.number ? `${card.name} #${card.number}` : card.name;
  return (
    <span className={styles.card}>
      <span className={cn(styles.position, position === 1 && styles.first)}>{position}</span>
      {card.frontImageUrl ? (
        <img className={styles.image} src={card.frontImageUrl} alt="" />
      ) : (
        <span className={styles.image} aria-hidden="true" />
      )}
      <span className={styles.cardText}>
        <span className={styles.name}>{title}</span>
        {card.album && <span className={styles.album}>{card.album.title}</span>}
      </span>
    </span>
  );
}

const columns: DataTableColumn<TopCard>[] = [
  { key: 'card', header: 'Classificação & Carta', render: RankedCardCell },
  {
    key: 'condition',
    header: 'Condição',
    render: ({ condition }) =>
      condition && <span className={styles.condition}>{condition.name}</span>,
  },
  {
    key: 'units',
    header: 'Vendas realizadas',
    render: ({ unitsSold }) => <span className={styles.units}>{unitsSoldLabel(unitsSold)}</span>,
  },
  {
    key: 'average',
    header: 'Preço médio',
    render: ({ averagePrice }) => (
      <span className={styles.average}>{formatReaisWithCents(averagePrice)}</span>
    ),
  },
  {
    key: 'revenue',
    header: 'Faturamento total',
    render: ({ revenue }) => (
      <span className={styles.revenue}>{formatReaisWithCents(revenue)}</span>
    ),
  },
];

interface SortProps {
  titleId: string;
  sort: TopCardsSort;
  onSortChange: (sort: TopCardsSort) => void;
}

function TopCardsHeader({ titleId, sort, onSortChange }: SortProps) {
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <h2 id={titleId} className={styles.title}>
          <span className={styles.trophy} aria-hidden="true">
            <Icon name="trophy" size={22} />
          </span>
          {TOP_CARDS_TEXT.title}
        </h2>
        <p className={styles.description}>{TOP_CARDS_TEXT.description}</p>
      </div>
      <div className={styles.sort}>
        <span aria-hidden="true">{TOP_CARDS_TEXT.sortLabel}</span>
        <Select
          label={TOP_CARDS_TEXT.sortLabel}
          hideLabel
          options={topCardsSortOptions}
          value={sort}
          onChange={(event) => onSortChange(event.target.value as TopCardsSort)}
        />
      </div>
    </header>
  );
}

function TopCardsContent({ period, sort }: { period: SellerPeriodQuery; sort: TopCardsSort }) {
  const query = useTopCards({ ...period, sort });
  if (query.isPending) return <LoadingState message={TOP_CARDS_TEXT.loading} />;
  if (query.isError) {
    return (
      <div className={styles.error}>
        <ErrorState title={TOP_CARDS_TEXT.error} />
        <Button variant="secondary" onClick={() => void query.refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  }
  return (
    <DataTable
      caption={TOP_CARDS_TEXT.title}
      columns={columns}
      rows={query.data.data}
      getRowKey={({ card }) => card.id}
      emptyMessage={topCardsEmptyMessage(query.data.meta)}
      flat
    />
  );
}

const CURRENT_MONTH: SellerPeriodQuery = { period: 'month' };

export function TopCardsTable({ query = CURRENT_MONTH }: { query?: SellerPeriodQuery }) {
  const [sort, setSort] = useState<TopCardsSort>('revenue');
  const titleId = useId();
  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <TopCardsHeader titleId={titleId} sort={sort} onSortChange={setSort} />
      <TopCardsContent period={query} sort={sort} />
    </section>
  );
}
