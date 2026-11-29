import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';

import { Badge } from '@/components/Badge/Badge';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Toast } from '@/components/Toast/Toast';
import { LoginRequiredDialog } from '@/features/auth';
import { CardGallery, CardIdentification } from '@/features/catalog';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';
import { paths } from '@/routes/paths';

import { CardListingsList } from '../../components/CardListingsList/CardListingsList';
import { ListingPurchasePanel } from '../../components/ListingPurchasePanel/ListingPurchasePanel';
import { ListingSellerCard } from '../../components/ListingSellerCard/ListingSellerCard';
import { type ListingActions, useListingActions } from '../../hooks/useListingActions';
import {
  badgesOf,
  breadcrumbOf,
  galleryOf,
  noticeOf,
  subtitleOf,
} from '../../listing-detail.format';
import { useListingDetail } from '../../listing-detail.queries';
import type { ListingDetail } from '../../listing-detail.types';
import styles from './ListingDetailPage.module.css';

function ListingNotFound() {
  return (
    <EmptyState
      title="Anúncio não encontrado"
      message="Este anúncio não existe ou não está mais disponível."
    >
      <Link to={paths.search}>Voltar para o marketplace</Link>
    </EmptyState>
  );
}

function ListingHeading({ listing }: { listing: ListingDetail }) {
  return (
    <div className={styles.heading}>
      <ul className={styles.badges} aria-label="Selos">
        {badgesOf(listing).map(({ kind, label }) => (
          <li key={kind}>
            <Badge shape="tag" tone={kind === 'rarity' ? 'warning' : 'info'}>
              {label}
            </Badge>
          </li>
        ))}
      </ul>
      <h1 className={styles.name}>{listing.card.name}</h1>
      <p className={styles.subtitle}>{subtitleOf(listing)}</p>
    </div>
  );
}

function ListingDetails({ listing, actions }: { listing: ListingDetail; actions: ListingActions }) {
  return (
    <div className={styles.details}>
      <ListingHeading listing={listing} />
      <ListingPurchasePanel listing={listing} actions={actions} />
      <ListingSellerCard listing={listing} actions={actions} />
      <CardIdentification identification={listing.card} />
    </div>
  );
}

function CheckoutNotice() {
  const location = useLocation();
  const [notice, setNotice] = useState(() => noticeOf(location.state));
  return <Toast message={notice} tone="warning" onDismiss={() => setNotice(null)} />;
}

function ListingDetailContent({ listing }: { listing: ListingDetail }) {
  const actions = useListingActions(listing);
  return (
    <article className={styles.page}>
      <nav aria-label="Caminho" className={styles.breadcrumb}>
        {breadcrumbOf(listing)}
      </nav>
      <div className={styles.top}>
        <CardGallery name={listing.card.name} images={galleryOf(listing)} />
        <ListingDetails listing={listing} actions={actions} />
      </div>
      <CardListingsList
        cardId={listing.card.id}
        count={0}
        listingCard={null}
        excludeListingId={listing.id}
      />
      <LoginRequiredDialog open={actions.loginOpen} onClose={actions.closeLogin} />
      <CheckoutNotice />
    </article>
  );
}

export function ListingDetailPage() {
  const { id = '' } = useParams();
  const { data, isPending, error } = useListingDetail(id);

  if (isPending) return <LoadingState message="Carregando anúncio…" />;
  if (error instanceof ApiError && error.status === HTTP_NOT_FOUND) return <ListingNotFound />;
  if (!data) return <ErrorState message="Não foi possível carregar o anúncio." />;
  return <ListingDetailContent listing={data} />;
}
