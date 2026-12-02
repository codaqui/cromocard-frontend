import { useState } from 'react';
import { useParams } from 'react-router';

import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { AddCardToCollectionModal } from '@/features/collection';
import { ApiError, HTTP_NOT_FOUND } from '@/lib/api-error';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import { useCollectionAlbum } from '../../album-detail.queries';
import type { CardsLayout, CardStatusTab, CollectionAlbum } from '../../album-detail.types';
import { AlbumCardsSection } from '../../components/AlbumCardsSection/AlbumCardsSection';
import { AlbumCardsToolbar } from '../../components/AlbumCardsToolbar/AlbumCardsToolbar';
import { AlbumDetailHeader } from '../../components/AlbumDetailHeader/AlbumDetailHeader';
import { AlbumTipBanner } from '../../components/AlbumTipBanner/AlbumTipBanner';
import styles from './AlbumDetailPage.module.css';

function AlbumCards({ album }: { album: CollectionAlbum }) {
  const [tab, setTab] = useState<CardStatusTab>('ALL');
  const [layout, setLayout] = useState<CardsLayout>('grid');
  return (
    <>
      <AlbumCardsToolbar
        counts={album.counts}
        totalCards={album.totalCards}
        tab={tab}
        onTabChange={setTab}
        layout={layout}
        onLayoutChange={setLayout}
      />
      <AlbumCardsSection
        albumId={album.albumId}
        tab={tab}
        layout={layout}
        hasCards={album.counts.all > 0}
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
