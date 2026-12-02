import { Button } from '@/components/Button/Button';
import { publicProfilePathFor } from '@/routes/paths';

import type { ListingActions } from '../../hooks/useListingActions';
import { locationOf } from '../../listing-detail.format';
import { UserIdentity } from '@/components/UserIdentity/UserIdentity';
import type { ListingDetail } from '../../listing-detail.types';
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
  return (
    <section className={styles.card} aria-label="Vendedor">
      <UserIdentity
        name={listing.seller.username}
        detail={locationOf(listing.seller.location)}
        href={publicProfilePathFor(listing.seller.id)}
      />
      <SellerActions listing={listing} actions={actions} />
    </section>
  );
}
