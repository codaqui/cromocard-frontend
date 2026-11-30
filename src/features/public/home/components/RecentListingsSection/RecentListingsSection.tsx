import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { paths } from '@/routes/paths';

import { homeLabels } from '../../home.labels';
import { useRecentListings } from '../../home.queries';
import type { RecentListing } from '../../home.types';
import { ListingCard } from '../ListingCard/ListingCard';
import { SectionHeader } from '../SectionHeader/SectionHeader';
import styles from './RecentListingsSection.module.css';

const labels = homeLabels.recent;

export const recentListingsPath = `${paths.marketplace}?ordem=recentes`;

function RecentListingsBody({ items }: { items: RecentListing[] }) {
  if (items.length === 0) return <EmptyState title={labels.empty} message={labels.emptyMessage} />;
  return (
    <ul className={styles.grid}>
      {items.map((listing) => (
        <li key={listing.id}>
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  );
}

export function RecentListingsSection() {
  const { data, isPending, isError } = useRecentListings();

  return (
    <section className={styles.section} aria-labelledby="recent-listings-title">
      <SectionHeader
        id="recent-listings-title"
        title={labels.title}
        linkLabel={labels.seeAll}
        linkTo={recentListingsPath}
      />
      {isPending && <LoadingState />}
      {isError && <ErrorState message={labels.error} />}
      {data && <RecentListingsBody items={data} />}
    </section>
  );
}
