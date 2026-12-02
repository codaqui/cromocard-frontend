import { useId } from 'react';

import { Badge } from '@/components/Badge/Badge';
import { Button } from '@/components/Button/Button';
import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { useStripeOnboarding } from '@/features/marketplace';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import {
  CARD_LISTINGS_SECTION_ID,
  listingDetailPathFor,
  publicProfilePathFor,
} from '@/routes/paths';
import { EMPTY_VALUE } from '@/utils/emptyValue';
import { formatReais } from '@/utils/formatReais';

import { UserIdentity } from '@/components/UserIdentity/UserIdentity';
import { locationOf } from '../../listing-detail.format';
import { useCardListings } from '../../listings.queries';
import type { CardOption, ListingSummary } from '../../listings.types';
import { CreateListingTrigger } from '../CreateListingTrigger/CreateListingTrigger';
import styles from './CardListingsList.module.css';

interface CardListingsListProps {
  cardId: string;
  /** Total do perfil da carta; sem ele, a lista espera o total da API. */
  count?: number;
  listingCard: CardOption | null;
  excludeListingId?: string;
}

const goTo = (url: string) => window.location.assign(url);

function SellThisCard({ card }: { card: CardOption }) {
  const onboarding = useStripeOnboarding(goTo);
  return (
    <CreateListingTrigger
      label="Anunciar esta carta"
      icon="add"
      canPublish
      card={card}
      onConnectAccount={() => onboarding.mutate()}
    />
  );
}

const HEADINGS = {
  card: {
    title: 'Anúncios disponíveis',
    subtitle: 'Pagamento retido pela CromoCard até você receber a carta',
    empty: 'Ainda não há anúncios ativos para esta carta.',
  },
  listing: {
    title: 'Outros anúncios desta carta',
    subtitle: 'Compare com os outros vendedores',
    empty: 'Não há outros anúncios desta carta.',
  },
};

type Heading = (typeof HEADINGS)[keyof typeof HEADINGS];

function SellerCell({ seller }: { seller: ListingSummary['seller'] }) {
  return (
    <UserIdentity
      name={seller.username}
      detail={locationOf(seller.location)}
      href={publicProfilePathFor(seller.id)}
    />
  );
}

function ConditionCell({ condition }: { condition: ListingSummary['condition'] }) {
  return (
    <span className={styles.condition}>
      <span className={styles.cellLabel}>Condição</span>
      {condition ? (
        <Badge shape="tag" tone="info">
          {condition.name}
        </Badge>
      ) : (
        EMPTY_VALUE
      )}
    </span>
  );
}

function ListingRow({ listing, highlighted }: { listing: ListingSummary; highlighted: boolean }) {
  return (
    <li className={styles.row}>
      <SellerCell seller={listing.seller} />
      <ConditionCell condition={listing.condition} />
      <span className={styles.price}>
        <span className={styles.cellLabel}>Preço</span>
        <span>{formatReais(listing.price)}</span>
      </span>
      <ButtonLink
        to={listingDetailPathFor(listing.id)}
        variant={highlighted ? 'primary' : 'secondary'}
        className={styles.view}
      >
        Ver anúncio
      </ButtonLink>
    </li>
  );
}

function EmptyListings({ listingCard, text }: { listingCard: CardOption | null; text: string }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyText}>{text}</p>
      {listingCard && <SellThisCard card={listingCard} />}
    </div>
  );
}

function SortSelect() {
  const id = useId();
  return (
    <div className={styles.sort}>
      <label htmlFor={id} className={styles.sortLabel}>
        Ordenar:
      </label>
      <select id={id} className={styles.sortSelect} defaultValue="price">
        <option value="price">Menor preço</option>
      </select>
    </div>
  );
}

function ListingsHeader({ count, heading }: { count: number | undefined; heading: Heading }) {
  return (
    <header className={styles.header}>
      <div>
        <h2 className={styles.title}>
          {count === undefined ? heading.title : `${heading.title} (${count})`}
        </h2>
        <p className={styles.subtitle}>{heading.subtitle}</p>
      </div>
      <SortSelect />
    </header>
  );
}

function ListingsColumns() {
  return (
    <div className={styles.columns} aria-hidden="true">
      <span>Vendedor</span>
      <span>Condição</span>
      <span>Preço</span>
      <span />
    </div>
  );
}

function LoadMoreButton({ loading, onLoad }: { loading: boolean; onLoad: () => void }) {
  return (
    <Button variant="secondary" className={styles.more} disabled={loading} onClick={onLoad}>
      Carregar mais
    </Button>
  );
}

interface ListingsQuery {
  cardId: string;
  excludeListingId?: string;
}

function ListingsRows({ listings }: { listings: ListingSummary[] }) {
  return (
    <div className={styles.table}>
      <ListingsColumns />
      <ul className={styles.list} aria-label="Anúncios disponíveis">
        {listings.map((listing, index) => (
          <ListingRow key={listing.id} listing={listing} highlighted={index === 0} />
        ))}
      </ul>
    </div>
  );
}

function ListingsTable({ cardId, excludeListingId }: ListingsQuery) {
  const { data, isPending, isError, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useCardListings(cardId, excludeListingId);
  if (isPending) return <LoadingState message="Carregando anúncios…" />;
  if (isError) return <ErrorState message="Não foi possível carregar os anúncios." />;
  const listings = data.pages.flatMap((page) => page.data);

  return (
    <>
      <ListingsRows listings={listings} />
      {hasNextPage && (
        <LoadMoreButton loading={isFetchingNextPage} onLoad={() => void fetchNextPage()} />
      )}
    </>
  );
}

function useTotalFromListOrProfile(
  cardId: string,
  profileCount: number | undefined,
  excludeListingId?: string,
): number | undefined {
  const { data } = useCardListings(cardId, excludeListingId);
  return data?.pages[0]?.meta.total ?? profileCount;
}

export function CardListingsList({
  cardId,
  count: profileCount,
  listingCard,
  excludeListingId,
}: CardListingsListProps) {
  const count = useTotalFromListOrProfile(cardId, profileCount, excludeListingId);
  const heading = excludeListingId ? HEADINGS.listing : HEADINGS.card;
  return (
    <section id={CARD_LISTINGS_SECTION_ID} className={styles.section}>
      <ListingsHeader count={count} heading={heading} />
      {count === 0 ? (
        <EmptyListings listingCard={listingCard} text={heading.empty} />
      ) : (
        <ListingsTable cardId={cardId} excludeListingId={excludeListingId} />
      )}
    </section>
  );
}
