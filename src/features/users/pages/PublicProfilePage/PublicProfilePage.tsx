import { Link, useParams } from 'react-router';

import { Badge } from '@/components/Badge/Badge';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { ListingCard } from '@/components/ListingCard/ListingCard';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';
import { paths } from '@/routes/paths';

import { ReportProfileAction } from '../../components/ReportProfileAction/ReportProfileAction';
import {
  profileSubtitle,
  publicProfileLabels as labels,
  sellerListingsTitle,
} from '../../public-profile.labels';
import { usePublicProfile, useSellerListings } from '../../public-profile.queries';
import type { PublicProfile } from '../../public-profile.types';
import styles from './PublicProfilePage.module.css';

function initialsOf(username: string | null): string {
  return (username ?? '?').slice(0, 2).toUpperCase();
}

function ProfileBadges({ profile }: { profile: PublicProfile }) {
  if (!profile.isSeller) return null;
  return (
    <ul className={styles.badges} aria-label="Selos">
      <li>
        <Badge shape="tag" tone="info">
          {labels.sellerBadge}
        </Badge>
      </li>
      {profile.payoutVerified && (
        <li className={styles.payoutBadge}>
          <Badge shape="tag" tone="success">
            {labels.payoutBadge}
          </Badge>
        </li>
      )}
    </ul>
  );
}

function ProfileStat({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.stat}>
      <dt className={styles.statLabel}>{label}</dt>
      <dd className={styles.statValue}>{value}</dd>
    </div>
  );
}

function ProfileHeader({ profile }: { profile: PublicProfile }) {
  return (
    <section className={styles.header}>
      <span className={styles.avatar} aria-hidden="true">
        {initialsOf(profile.username)}
      </span>
      <div className={styles.identity}>
        <h1 className={styles.name}>{profile.username ?? labels.noUsername}</h1>
        <p className={styles.subtitle}>{profileSubtitle(profile)}</p>
        <ProfileBadges profile={profile} />
      </div>
      <dl className={styles.stats}>
        <ProfileStat label={labels.completedSales} value={profile.completedSales} />
        <ProfileStat label={labels.activeListings} value={profile.activeListings} />
      </dl>
    </section>
  );
}

function SellerListings({ profile }: { profile: PublicProfile }) {
  const { data } = useSellerListings(profile.id);
  if (!data || data.meta.total === 0) return null;
  return (
    <section className={styles.listings} aria-labelledby="seller-listings-title">
      <h2 id="seller-listings-title" className={styles.sectionTitle}>
        {sellerListingsTitle(profile.username, data.meta.total)}
      </h2>
      <ul className={styles.grid}>
        {data.data.map((listing) => (
          <li key={listing.id}>
            <ListingCard listing={listing} showSeller={false} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function PublicProfileContent({ profile }: { profile: PublicProfile }) {
  return (
    <article className={styles.page}>
      <ProfileHeader profile={profile} />
      <ReportProfileAction profile={profile} />
      <SellerListings profile={profile} />
      <p className={styles.notice}>{labels.privacyNotice}</p>
    </article>
  );
}

function ProfileNotFound() {
  return (
    <EmptyState title={labels.notFound} message={labels.notFoundDescription}>
      <Link to={paths.search}>Voltar para o marketplace</Link>
    </EmptyState>
  );
}

export function PublicProfilePage() {
  const { id = '' } = useParams();
  const { data, isPending, error } = usePublicProfile(id);

  if (isPending) return <LoadingState message={labels.loading} />;
  if (error instanceof ApiError && error.status === HTTP_NOT_FOUND) return <ProfileNotFound />;
  if (!data) return <ErrorState message={labels.loadError} />;
  return <PublicProfileContent profile={data} />;
}
