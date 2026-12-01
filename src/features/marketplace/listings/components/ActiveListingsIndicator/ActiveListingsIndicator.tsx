import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import { sellerListingsTabPath } from '../../hooks/useSellerListingsFilters';
import { useSellerListings } from '../../listings.queries';
import styles from './ActiveListingsIndicator.module.css';

const countsOnly = { status: 'ACTIVE', sort: '-createdAt', page: 1, pageSize: 1 } as const;

const hintOf = ({
  active,
  paused,
  soldOut,
}: {
  active: number;
  paused: number;
  soldOut: number;
}) =>
  active + paused + soldOut === 0
    ? 'Nenhum anúncio publicado'
    : `${paused} pausados • ${soldOut} esgotados`;

export function ActiveListingsIndicator() {
  const query = useSellerListings(countsOnly);
  if (!query.data) return null;

  const { counts } = query.data.meta;
  return (
    <Link className={styles.indicator} to={sellerListingsTabPath(paths.seller.listings, 'ACTIVE')}>
      <span className={styles.header}>
        <span className={styles.heading}>
          <span className={styles.eyebrow}>Inventário</span>
          <span className={styles.label}>Anúncios Ativos</span>
        </span>
        <span className={styles.icon} aria-hidden="true">
          <Icon name="cards" size={20} />
        </span>
      </span>
      <span className={styles.value}>{`${counts.active} cartas`}</span>
      <span className={styles.hint}>{hintOf(counts)}</span>
    </Link>
  );
}
