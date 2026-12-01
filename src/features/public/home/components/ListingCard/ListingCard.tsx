import { Link } from 'react-router';

import { listingDetailPathFor } from '@/routes/paths';

import { formatPrice, joinMeta } from '../../home.format';
import { homeLabels } from '../../home.labels';
import type { RecentListing } from '../../home.types';
import { CardThumb } from '../CardThumb/CardThumb';
import styles from './ListingCard.module.css';

export function ListingCard({ listing }: { listing: RecentListing }) {
  const { id, card, category, album, condition, price, seller, imageUrl } = listing;
  return (
    <Link to={listingDetailPathFor(id)} className={styles.card}>
      <CardThumb src={imageUrl} alt={card.name} />
      <span className={styles.meta}>{joinMeta(category?.name, album?.title)}</span>
      <span className={styles.name}>{card.name}</span>
      {condition && <span className={styles.condition}>{condition.name}</span>}
      <span className={styles.footer}>
        <span className={styles.price}>
          <span className={styles.priceLabel}>{homeLabels.recent.price}</span>
          {formatPrice(price)}
        </span>
        {seller.username && <span className={styles.seller}>@{seller.username}</span>}
      </span>
    </Link>
  );
}
