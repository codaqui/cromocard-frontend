import { Button } from '@/components/Button/Button';
import { EMPTY_VALUE } from '@/utils/emptyValue';

import type { ListingActions } from '../../hooks/useListingActions';
import { sellerLocationOf } from '../../listing-detail.format';
import type { ListingDetail } from '../../listing-detail.types';
import { initialsOf } from '../../listings.format';
import styles from './ListingSellerCard.module.css';

interface ListingSellerCardProps {
  listing: ListingDetail;
  actions: ListingActions;
}

function SellerActions({ listing, actions }: ListingSellerCardProps) {
  if (actions.isOwner) return null;
  return (
    <div className={styles.actions}>
      {listing.availability === 'AVAILABLE' && (
        <Button variant="secondary" onClick={actions.onContact}>
          Entrar em contato
        </Button>
      )}
      <button type="button" className={styles.report} onClick={actions.onReport}>
        <span aria-hidden="true">⚑</span> Denunciar anúncio
      </button>
    </div>
  );
}

export function ListingSellerCard({ listing, actions }: ListingSellerCardProps) {
  const location = sellerLocationOf(listing);
  return (
    <section className={styles.card} aria-label="Vendedor">
      <div className={styles.seller}>
        <span className={styles.avatar} aria-hidden="true">
          {initialsOf(listing.seller.username)}
        </span>
        <span className={styles.identity}>
          <span className={styles.username}>{listing.seller.username ?? EMPTY_VALUE}</span>
          {location && <span className={styles.location}>{location}</span>}
        </span>
      </div>
      <SellerActions listing={listing} actions={actions} />
    </section>
  );
}
