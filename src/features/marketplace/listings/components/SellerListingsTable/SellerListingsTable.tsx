import { DataTable, type DataTableColumn } from '@/components/DataTable/DataTable';

import { formatReaisWithCents } from '@/utils/formatReais';
import { sellerListingStatusOf } from '../../listings.labels';
import type { SellerListing } from '../../listings.types';
import { ListingTag } from '../ListingTag/ListingTag';
import {
  type SellerListingActionHandlers,
  SellerListingActions,
  SellerListingActionsHeader,
} from '../SellerListingActions/SellerListingActions';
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
  return <ListingTag tone={tone}>{label}</ListingTag>;
}

const baseColumns: DataTableColumn<SellerListing>[] = [
  { key: 'card', header: 'Carta', render: CardCell },
  {
    key: 'condition',
    header: 'Condição',
    render: ({ condition }) => condition && <ListingTag>{condition.name}</ListingTag>,
  },
  {
    key: 'price',
    header: 'Preço',
    render: ({ price }) => <span className={styles.price}>{formatReaisWithCents(price)}</span>,
  },
  { key: 'stock', header: 'Estoque', render: ({ availableQuantity }) => availableQuantity },
  { key: 'status', header: 'Status', render: StatusCell },
];

function columnsOf(actions?: SellerListingActionHandlers): DataTableColumn<SellerListing>[] {
  if (!actions) return baseColumns;
  const actionsColumn: DataTableColumn<SellerListing> = {
    key: 'actions',
    header: <SellerListingActionsHeader />,
    render: (listing) => <SellerListingActions listing={listing} {...actions} />,
  };
  return [...baseColumns, actionsColumn];
}

interface SellerListingsTableProps {
  listings: SellerListing[];
  emptyMessage: string;
  actions?: SellerListingActionHandlers;
}

export function SellerListingsTable({ listings, emptyMessage, actions }: SellerListingsTableProps) {
  return (
    <DataTable
      caption="Meus anúncios"
      columns={columnsOf(actions)}
      rows={listings}
      getRowKey={({ id }) => id}
      emptyMessage={emptyMessage}
      flat
    />
  );
}
