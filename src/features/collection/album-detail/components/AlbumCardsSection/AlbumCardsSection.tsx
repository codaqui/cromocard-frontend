import { Button } from '@/components/Button/Button';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Toast } from '@/components/Toast/Toast';
import { cn } from '@/utils/cn';

import { albumFilterTexts } from '../../album-filter/album-filter.labels';
import { albumDetailTexts as texts, markerLabels } from '../../album-detail.labels';
import { cardElementsTexts } from '../../card-elements/card-elements.labels';
import { useAlbumCards } from '../../album-detail.queries';
import type {
  AlbumCard,
  AlbumCardActions,
  AlbumCardsFilter,
  CardsLayout,
} from '../../album-detail.types';
import { useCardMarking } from '../../hooks/useCardMarking';
import { AlbumCardRow } from '../AlbumCardRow/AlbumCardRow';
import { AlbumCardTile } from '../AlbumCardTile/AlbumCardTile';
import { RemoveCardDialog } from '../RemoveCardDialog/RemoveCardDialog';
import styles from './AlbumCardsSection.module.css';

type CardsQuery = ReturnType<typeof useAlbumCards>;

interface AlbumCardsSectionProps {
  albumId: string;
  filter: AlbumCardsFilter;
  layout: CardsLayout;
  hasCards: boolean;
  tabTotal: number;
  onClearFilters?: () => void;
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

interface CardsView {
  layout: CardsLayout;
  actions: AlbumCardActions;
  isFiltered: boolean;
  onClearFilters?: () => void;
}

function CardsList({ cards, view }: { cards: AlbumCard[]; view: CardsView }) {
  const Item = view.layout === 'grid' ? AlbumCardTile : AlbumCardRow;
  return (
    <ul className={cn(styles.cards, styles[view.layout])} aria-label={texts.cardsTitle}>
      {cards.map((card) => (
        <li key={card.cardId}>
          <Item card={card} actions={view.actions} />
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

function NoCardsFound({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState className={styles.emptySelection} title={cardElementsTexts.emptyTitle}>
      <Button variant="secondary" className={styles.clearFilters} onClick={onClear}>
        {cardElementsTexts.clearFilters}
      </Button>
    </EmptyState>
  );
}

const isEmptyPage = (query: CardsQuery) => query.data?.pages[0]?.meta.total === 0;

function EmptyResult({ view }: { view: CardsView }) {
  return view.onClearFilters ? <NoCardsFound onClear={view.onClearFilters} /> : <EmptySelection />;
}

const showsEmptyResult = (query: CardsQuery, { isFiltered, onClearFilters }: CardsView) =>
  isEmptyPage(query) && (isFiltered || onClearFilters !== undefined);

function CardsContent({ query, view }: { query: CardsQuery; view: CardsView }) {
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState message={query.error.message} />;
  if (showsEmptyResult(query, view)) return <EmptyResult view={view} />;
  return (
    <>
      <CardsList cards={query.data.pages.flatMap((page) => page.data)} view={view} />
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

function CardsHeading({ query, tabTotal }: { query: CardsQuery; tabTotal: number }) {
  return (
    <div className={styles.heading}>
      <h2 id="album-cards-title" className={styles.title}>
        {texts.cardsTitle}
      </h2>
      <ShowingCount query={query} tabTotal={tabTotal} />
      <MarkersHint />
    </div>
  );
}

type CardMarkingState = ReturnType<typeof useCardMarking>;

function MarkingFeedback({ marking }: { marking: CardMarkingState }) {
  const { removal, notice, dismissNotice } = marking;
  return (
    <>
      {removal.card && (
        <RemoveCardDialog
          card={removal.card}
          onConfirm={removal.confirm}
          onCancel={removal.cancel}
        />
      )}
      <Toast message={notice} tone="danger" onDismiss={dismissNotice} />
    </>
  );
}

export function AlbumCardsSection({
  albumId,
  filter,
  layout,
  hasCards,
  tabTotal,
  onClearFilters,
}: AlbumCardsSectionProps) {
  const query = useAlbumCards(albumId, filter);
  const marking = useCardMarking(albumId);
  const isFiltered = filter.categoryId !== undefined;
  const view = { layout, actions: marking.actions, isFiltered, onClearFilters };
  return (
    <section className={styles.section} aria-labelledby="album-cards-title">
      <CardsHeading query={query} tabTotal={tabTotal} />
      {hasCards ? <CardsContent query={query} view={view} /> : <EmptyAlbum />}
      <MarkingFeedback marking={marking} />
    </section>
  );
}
