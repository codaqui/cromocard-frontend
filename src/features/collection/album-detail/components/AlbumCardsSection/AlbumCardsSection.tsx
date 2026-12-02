import { Button } from '@/components/Button/Button';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Toast } from '@/components/Toast/Toast';
import { cn } from '@/utils/cn';

import { albumDetailTexts as texts, markerLabels } from '../../album-detail.labels';
import { useAlbumCards } from '../../album-detail.queries';
import type {
  AlbumCard,
  AlbumCardActions,
  CardsLayout,
  CardStatusTab,
} from '../../album-detail.types';
import { useCardMarking } from '../../hooks/useCardMarking';
import { AlbumCardRow } from '../AlbumCardRow/AlbumCardRow';
import { AlbumCardTile } from '../AlbumCardTile/AlbumCardTile';
import { RemoveCardDialog } from '../RemoveCardDialog/RemoveCardDialog';
import styles from './AlbumCardsSection.module.css';

type CardsQuery = ReturnType<typeof useAlbumCards>;

interface AlbumCardsSectionProps {
  albumId: string;
  tab: CardStatusTab;
  layout: CardsLayout;
  hasCards: boolean;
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

function CardsContent({ query, view }: { query: CardsQuery; view: CardsView }) {
  if (query.isPending) return <LoadingState />;
  if (query.isError) return <ErrorState message={query.error.message} />;
  return (
    <>
      <CardsList cards={query.data.pages.flatMap((page) => page.data)} view={view} />
      <LoadMore query={query} />
    </>
  );
}

function ShowingCount({ query }: { query: CardsQuery }) {
  const pages = query.data?.pages;
  const lastPage = pages?.at(-1);
  if (!pages || !lastPage) return null;
  const shown = pages.reduce((total, page) => total + page.data.length, 0);
  return <span className={styles.showing}>{texts.showing(shown, lastPage.meta.total)}</span>;
}

export function AlbumCardsSection({ albumId, tab, layout, hasCards }: AlbumCardsSectionProps) {
  const query = useAlbumCards(albumId, tab);
  const { actions, removal, notice, dismissNotice } = useCardMarking(albumId);
  return (
    <section className={styles.section} aria-labelledby="album-cards-title">
      <div className={styles.heading}>
        <h2 id="album-cards-title" className={styles.title}>
          {texts.cardsTitle}
        </h2>
        <ShowingCount query={query} />
        <MarkersHint />
      </div>
      {hasCards ? <CardsContent query={query} view={{ layout, actions }} /> : <EmptyAlbum />}
      {removal.card && (
        <RemoveCardDialog
          card={removal.card}
          onConfirm={removal.confirm}
          onCancel={removal.cancel}
        />
      )}
      <Toast message={notice} tone="danger" onDismiss={dismissNotice} />
    </section>
  );
}
