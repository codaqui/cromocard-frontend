import { Link } from 'react-router';

import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { paths } from '@/routes/paths';

import { formatMemberSince, formatPercent } from '../../collection.format';
import { collectionLabels } from '../../collection.labels';
import { useCollectionSummary } from '../../collection.queries';
import type { CollectionSummary } from '../../collection.types';
import { CollectionCardsGrid } from '../../components/CollectionCardsGrid/CollectionCardsGrid';
import { CollectionSummaryCards } from '../../components/CollectionSummaryCards/CollectionSummaryCards';
import { FeaturedAlbum } from '../../components/FeaturedAlbum/FeaturedAlbum';
import styles from './CollectionHomePage.module.css';

function subtitleOf({ collector, activeAlbums, averageProgress }: CollectionSummary): string {
  return [
    collectionLabels.memberSince(formatMemberSince(collector.memberSince)),
    collectionLabels.activeAlbums(activeAlbums),
    collectionLabels.averageProgress(formatPercent(averageProgress)),
  ].join(' • ');
}

function HeaderActions() {
  return (
    <div className={styles.actions}>
      <ButtonLink to={paths.collectionShare} variant="secondary">
        {collectionLabels.shareCollection}
      </ButtonLink>
      <ButtonLink to={paths.profile} variant="secondary">
        {collectionLabels.editProfile}
      </ButtonLink>
    </div>
  );
}

function Greeting({ summary }: { summary: CollectionSummary }) {
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>{collectionLabels.eyebrow}</p>
        <h1 className={styles.title}>{collectionLabels.greeting(summary.collector.firstName)}</h1>
        <p className={styles.subtitle}>{subtitleOf(summary)}</p>
      </div>
      <HeaderActions />
    </header>
  );
}

function EmptyCollection() {
  return (
    <EmptyState title={collectionLabels.emptyTitle} message={collectionLabels.emptyMessage}>
      <Link to={paths.search} className={styles.addFirst}>
        {collectionLabels.addFirstAlbum}
      </Link>
    </EmptyState>
  );
}

function CollectionContent({ summary }: { summary: CollectionSummary }) {
  if (summary.activeAlbums === 0) return <EmptyCollection />;
  return (
    <>
      {summary.featuredAlbum && <FeaturedAlbum album={summary.featuredAlbum} />}
      <CollectionCardsGrid />
    </>
  );
}

export function CollectionHomePage() {
  const { data, isPending, isError, error } = useCollectionSummary();

  if (isPending) return <LoadingState />;
  if (isError) return <ErrorState message={error.message} />;
  return (
    <div className={styles.page}>
      <Greeting summary={data} />
      <CollectionSummaryCards summary={data} />
      <CollectionContent summary={data} />
    </div>
  );
}
