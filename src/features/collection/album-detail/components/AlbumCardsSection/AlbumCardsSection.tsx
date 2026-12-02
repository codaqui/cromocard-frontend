import { Button } from '@/components/Button/Button';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { cn } from '@/utils/cn';

import { albumFilterTexts } from '../../album-filter/album-filter.labels';
import { albumDetailTexts as texts, markerLabels } from '../../album-detail.labels';
import { useAlbumCards } from '../../album-detail.queries';
import type { AlbumCard, AlbumCardsFilter, CardsLayout } from '../../album-detail.types';
import { AlbumCardRow } from '../AlbumCardRow/AlbumCardRow';
import { AlbumCardTile } from '../AlbumCardTile/AlbumCardTile';
import styles from './AlbumCardsSection.module.css';

type CardsQuery = ReturnType<typeof useAlbumCards>;

interface AlbumCardsSectionProps {
  albumId: string;
  filter: AlbumCardsFilter;
  layout: CardsLayout;
  hasCards: boolean;
  tabTotal: number;
}

function MarkersHint() {
  return (
    <p className={styles.hint}>
      {texts.markersHint} <strong className={styles.owned}>{markerLabels.OWNED}</strong>,{' '}
      <strong className={styles.missing}>{markerLabels.MISSING}</strong> {texts.markersHintOr}{' '}
      <strong className={styles.duplicate}>{markerLabels.DUPLICATE}</strong> {texts.markersHintEnd}
    </p>
  );
}

function EmptyAlbum() {
  return (
    <EmptyState className={styles.empty} title={texts.emptyTitle}>
      <span className={styles.emptyIcon} aria-hidden="true">
        <Icon name="cards" size={24} />
      </span>
    </EmptyState>
  );
}

function CardsList({ cards, layout }: { cards: AlbumCard[]; layout: CardsLayout }) {
  const Item = layout === 'grid' ? AlbumCardTile : AlbumCardRow;
  return (
    <ul className={cn(styles.cards, styles[layout])} aria-label={texts.cardsTitle}>
      {cards.map((card) => (
        <li key={card.cardId}>
          <Item card={card} />
        </li>
      ))}
    </ul>
  );
}

function LoadMore({ query }: { query: CardsQuery }) {
  if (!query.hasNextPage) return null;
  return (
    <Button
      variant="secondary"
      className={styles.loadMore}
      disabled={query.isFetchingNextPage}
      onClick={() => void query.fetchNextPage()}
    >
      {query.isFetchingNextPage ? texts.loadingMore : texts.loadMore}
    </Button>
  );
}

function EmptySelection() {
  return (
    <EmptyState
      className={styles.emptySelection}
      title={albumFilterTexts.emptyTitle}
      message={albumFilterTexts.emptyMessage}
    />
  );
}

const isEmptyPage = (query: CardsQuery) => query.data?.pages[0]?.meta.total === 0;

function CardsContent({ query, layout }: { query: CardsQuery; layout: CardsLayout }) {
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState message={query.error.message} />;
  if (isEmptyPage(query)) return <EmptySelection />;
  return (
    <>
      <CardsList cards={query.data.pages.flatMap((page) => page.data)} layout={layout} />
      <LoadMore query={query} />
    </>
  );
}

function ShowingCount({ query, tabTotal }: { query: CardsQuery; tabTotal: number }) {
  const pages = query.data?.pages;
  if (!pages) return null;
  const shown = pages.reduce((total, page) => total + page.data.length, 0);
  return <span className={styles.showing}>{texts.showing(shown, tabTotal)}</span>;
}

export function AlbumCardsSection({
  albumId,
  filter,
  layout,
  hasCards,
  tabTotal,
}: AlbumCardsSectionProps) {
  const query = useAlbumCards(albumId, filter);
  return (
    <section className={styles.section} aria-labelledby="album-cards-title">
      <div className={styles.heading}>
        <h2 id="album-cards-title" className={styles.title}>
          {texts.cardsTitle}
        </h2>
        <ShowingCount query={query} tabTotal={tabTotal} />
        <MarkersHint />
      </div>
      {hasCards ? <CardsContent query={query} layout={layout} /> : <EmptyAlbum />}
    </section>
  );
}
