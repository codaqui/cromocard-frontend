import { useState } from 'react';
import { useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { AddCardToCollectionModal } from '@/features/collection';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';

import { SelectionFilter } from '../../components/SelectionFilter/SelectionFilter';
import { albumDetailTexts as texts, cardStatusTabs } from '../../album-detail.labels';
import { useCollectionAlbum } from '../../album-detail.queries';
import type { CardsLayout, CardStatusTab, CollectionAlbum } from '../../album-detail.types';
import { AlbumCardsSection } from '../../components/AlbumCardsSection/AlbumCardsSection';
import { AlbumCardsToolbar } from '../../components/AlbumCardsToolbar/AlbumCardsToolbar';
import { AlbumDetailHeader } from '../../components/AlbumDetailHeader/AlbumDetailHeader';
import { AlbumTipBanner } from '../../components/AlbumTipBanner/AlbumTipBanner';
import styles from './AlbumDetailPage.module.css';

const tabTotalOf = ({ counts }: CollectionAlbum, tab: CardStatusTab) =>
  counts[cardStatusTabs.find(({ id }) => id === tab)?.count ?? 'all'];

function useAlbumCardsView(albumId: string) {
  const [tab, setTab] = useState<CardStatusTab>('ALL');
  const [categoryId, setCategoryId] = useState<string>();
  const [layout, setLayout] = useState<CardsLayout>('grid');
  const selectionFilter = (
    <SelectionFilter albumId={albumId} selectedId={categoryId} onSelect={setCategoryId} />
  );
  return { tab, setTab, categoryId, layout, setLayout, selectionFilter };
}

function AlbumCards({ album }: { album: CollectionAlbum }) {
  const { tab, setTab, categoryId, layout, setLayout, selectionFilter } = useAlbumCardsView(
    album.albumId,
  );
  return (
    <>
      <AlbumCardsToolbar
        counts={album.counts}
        totalCards={album.totalCards}
        tab={tab}
        onTabChange={setTab}
        layout={layout}
        onLayoutChange={setLayout}
        selectionFilter={selectionFilter}
      />
      <AlbumCardsSection
        albumId={album.albumId}
        filter={{ tab, categoryId }}
        layout={layout}
        hasCards={album.counts.all > 0}
        tabTotal={tabTotalOf(album, tab)}
      />
    </>
  );
}

function AlbumDetail({ album }: { album: CollectionAlbum }) {
  const [isAddingCard, setAddingCard] = useState(false);
  return (
    <article className={styles.page}>
      <AlbumDetailHeader album={album} onAddCard={() => setAddingCard(true)} />
      <AlbumCards album={album} />
      <AlbumTipBanner albumId={album.albumId} />
      <AddCardToCollectionModal
        open={isAddingCard}
        onClose={() => setAddingCard(false)}
        albumId={album.albumId}
      />
    </article>
  );
}

const isNotFound = (error: unknown) => error instanceof ApiError && error.status === HTTP_NOT_FOUND;

export function AlbumDetailPage() {
  const { id = '' } = useParams();
  const { data, isPending, error } = useCollectionAlbum(id);
  if (isPending) return <LoadingState />;
  if (isNotFound(error)) {
    return <EmptyState title={texts.notFoundTitle} message={texts.notFoundMessage} />;
  }
  if (!data) return <ErrorState message={error?.message} />;
  return <AlbumDetail key={data.albumId} album={data} />;
}
