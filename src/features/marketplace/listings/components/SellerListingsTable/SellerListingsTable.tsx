import { Badge } from '@/components/Badge/Badge';
import { DataTable, type DataTableColumn } from '@/components/DataTable/DataTable';

import { formatListingPrice } from '../../listings.format';
import { sellerListingStatusOf } from '../../listings.labels';
import type { SellerListing } from '../../listings.types';
import styles from './SellerListingsTable.module.css';

function CardCell({ card }: SellerListing) {
  return (
    <span className={styles.card}>
      {card.frontImageUrl ? (
        <img className={styles.image} src={card.frontImageUrl} alt="" />
      ) : (
        <span className={styles.image} aria-hidden="true" />
      )}
      <span className={styles.cardText}>
        <span className={styles.name}>{card.name}</span>
        {card.album && <span className={styles.album}>{card.album.title}</span>}
      </span>
    </span>
  );
}

function StatusCell(listing: SellerListing) {
  const { label, tone } = sellerListingStatusOf(listing);
  return (
    <Badge shape="tag" tone={tone}>
      {label}
    </Badge>
  );
}

const columns: DataTableColumn<SellerListing>[] = [
  { key: 'card', header: 'Carta', render: CardCell },
  {
    key: 'condition',
    header: 'Condição',
    render: ({ condition }) => condition && <Badge shape="tag">{condition.name}</Badge>,
  },
  {
    key: 'price',
    header: 'Preço',
    render: ({ price }) => <span className={styles.price}>{formatListingPrice(price)}</span>,
  },
  { key: 'stock', header: 'Estoque', render: ({ availableQuantity }) => availableQuantity },
  { key: 'status', header: 'Status', render: StatusCell },
];

interface SellerListingsTableProps {
  listings: SellerListing[];
  emptyMessage: string;
}

export function SellerListingsTable({ listings, emptyMessage }: SellerListingsTableProps) {
  return (
    <DataTable
      caption="Meus anúncios"
      columns={columns}
      rows={listings}
      getRowKey={({ id }) => id}
      emptyMessage={emptyMessage}
      flat
    />
  );
}
