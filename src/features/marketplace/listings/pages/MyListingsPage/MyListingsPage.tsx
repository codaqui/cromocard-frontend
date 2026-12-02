import { useStripeOnboarding } from '@/features/marketplace';
import { Button } from '@/components/Button/Button';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Pagination } from '@/components/Pagination/Pagination';
import { Select } from '@/components/Select/Select';
import { Tabs } from '@/components/Tabs/Tabs';
import { TextField } from '@/components/TextField/TextField';

import { CreateListingTrigger } from '../../components/CreateListingTrigger/CreateListingTrigger';
import { SellerListingDialogs } from '../../components/SellerListingDialogs/SellerListingDialogs';
import { SellerListingsSummary } from '../../components/SellerListingsSummary/SellerListingsSummary';
import { SellerListingsTable } from '../../components/SellerListingsTable/SellerListingsTable';
import {
  type SellerListingActionsState,
  useSellerListingActions,
} from '../../hooks/useSellerListingActions';
import {
  type SellerListingsFilters,
  useSellerListingsFilters,
} from '../../hooks/useSellerListingsFilters';
import {
  SELLER_LISTINGS_TAB_BY_ID,
  SELLER_LISTINGS_TABS,
  sellerListingSortOptions,
} from '../../listings.labels';
import { useSellerListings } from '../../listings.queries';
import type {
  SellerListingCounts,
  SellerListingSort,
  SellerListingsMeta,
  SellerListing,
} from '../../listings.types';
import styles from './MyListingsPage.module.css';

const goTo = (url: string) => window.location.assign(url);

function CreateListingAction() {
  const onboarding = useStripeOnboarding(goTo);
  return (
    <CreateListingTrigger
      label="Criar Novo Anúncio"
      icon="add"
      canPublish
      onConnectAccount={() => onboarding.mutate()}
    />
  );
}

function PageHeader({ counts }: { counts?: SellerListingCounts }) {
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <p className={styles.eyebrow}>
          <span className={styles.role}>Vendedor</span>
          {counts && <span>{`• ${counts.active} ativos • ${counts.paused} pausados`}</span>}
        </p>
        <h1 className={styles.title}>Meus Anúncios</h1>
        <p className={styles.description}>
          Gerencie as cartas que você colocou à venda: edite, pause, reative ou exclua anúncios do
          marketplace.
        </p>
      </div>
      <CreateListingAction />
    </header>
  );
}

function ListingsToolbar({ search, sort, changeSearch, changeSort }: SellerListingsFilters) {
  return (
    <div className={styles.toolbar}>
      <TextField
        label="Buscar por carta ou coleção"
        hideLabel
        placeholder="Buscar por carta ou coleção..."
        icon="search"
        type="search"
        className={styles.search}
        value={search}
        onChange={(event) => changeSearch(event.target.value)}
      />
      <Select
        label="Ordenar"
        hideLabel
        options={sellerListingSortOptions}
        className={styles.sort}
        value={sort}
        onChange={(event) => changeSort(event.target.value as SellerListingSort)}
      />
    </div>
  );
}

interface ListingsPanelProps {
  filters: SellerListingsFilters;
  actions: SellerListingActionsState;
  listings: SellerListing[];
  meta: SellerListingsMeta;
}

const tabItemsOf = (counts: SellerListingCounts) =>
  SELLER_LISTINGS_TABS.map(({ id, label, countOf }) => ({
    id,
    label: `${label} (${countOf(counts)})`,
  }));

function ListingsFooter({ filters, listings, meta }: Omit<ListingsPanelProps, 'actions'>) {
  return (
    <footer className={styles.footer}>
      <span>{`Mostrando ${listings.length} de ${meta.total} anúncios`}</span>
      <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={filters.changePage} />
    </footer>
  );
}

function ListingsPanel({ filters, actions, listings, meta }: ListingsPanelProps) {
  return (
    <section className={styles.panel}>
      <Tabs
        label="Anúncios por situação"
        items={tabItemsOf(meta.counts)}
        activeId={filters.tab}
        onChange={filters.changeTab}
        actions={<ListingsToolbar {...filters} />}
        variant="pills"
      >
        <SellerListingsTable
          listings={listings}
          emptyMessage={SELLER_LISTINGS_TAB_BY_ID[filters.tab].emptyMessage}
          actions={actions.handlers}
        />
        <ListingsFooter filters={filters} listings={listings} meta={meta} />
      </Tabs>
    </section>
  );
}

function ListingsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.error}>
      <ErrorState title="Não foi possível carregar os seus anúncios" />
      <Button variant="secondary" onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}

function ListingsContent({
  filters,
  actions,
}: {
  filters: SellerListingsFilters;
  actions: SellerListingActionsState;
}) {
  const query = useSellerListings(filters.params);

  if (query.isPending) return <LoadingState message="Carregando os seus anúncios…" />;
  if (query.isError) return <ListingsError onRetry={() => void query.refetch()} />;
  return (
    <>
      <PageHeader counts={query.data.meta.counts} />
      <SellerListingsSummary counts={query.data.meta.counts} />
      <ListingsPanel
        filters={filters}
        actions={actions}
        listings={query.data.data}
        meta={query.data.meta}
      />
    </>
  );
}

export function MyListingsPage() {
  const filters = useSellerListingsFilters();
  const actions = useSellerListingActions();
  return (
    <div className={styles.page}>
      <ListingsContent filters={filters} actions={actions} />
      <SellerListingDialogs actions={actions} />
    </div>
  );
}
