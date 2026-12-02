import { Link } from 'react-router';

import { listingDetailPathFor } from '@/routes/paths';

import { formatPrice, joinMeta } from './listingCard.format';
import { listingLabels } from './listingCard.labels';
import type { PublicListing } from '@/types/public-listing';
import { CardThumb } from '@/components/CardThumb/CardThumb';
import styles from './ListingCard.module.css';

interface ListingCardProps {
  listing: PublicListing;
  showSeller?: boolean;
}

export function ListingCard({ listing, showSeller = true }: ListingCardProps) {
  const { id, card, category, album, condition, price, seller, imageUrl } = listing;
  return (
    <Link to={listingDetailPathFor(id)} className={styles.card}>
      <CardThumb src={imageUrl} alt={card.name} />
      <span className={styles.meta}>{joinMeta(category?.name, album?.title)}</span>
      <span className={styles.name}>{card.name}</span>
      {condition && <span className={styles.condition}>{condition.name}</span>}
      <span className={styles.footer}>
        <span className={styles.price}>
          <span className={styles.priceLabel}>{listingLabels.price}</span>
          {formatPrice(price)}
        </span>
        {showSeller && seller.username && <span className={styles.seller}>@{seller.username}</span>}
      </span>
    </Link>
  );
}
