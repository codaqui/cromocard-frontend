import { Link } from 'react-router';

import { paths } from '@/routes/paths';

import { sellerListingsTabPath } from '../../hooks/useSellerListingsFilters';
import { useSellerListings } from '../../listings.queries';
import styles from './ActiveListingsIndicator.module.css';

const countsOnly = { status: 'ACTIVE', sort: '-createdAt', page: 1, pageSize: 1 } as const;

export function ActiveListingsIndicator() {
  const query = useSellerListings(countsOnly);
  if (!query.data) return null;

  const { active, paused, soldOut } = query.data.meta.counts;
  return (
    <Link className={styles.indicator} to={sellerListingsTabPath(paths.seller.listings, 'ACTIVE')}>
      <span className={styles.label}>Anúncios Ativos</span>
      <span className={styles.value}>{`${active} cartas`}</span>
      <span className={styles.hint}>{`${paused} pausados • ${soldOut} esgotados`}</span>
    </Link>
  );
}
