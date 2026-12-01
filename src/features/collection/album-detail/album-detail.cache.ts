import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query';

import { albumDetailKeys } from './album-detail.keys';
import type {
  AlbumCard,
  AlbumCardCounts,
  AlbumCardsPage,
  CardMarking,
  CollectionAlbum,
} from './album-detail.types';

export type AlbumCacheSnapshot = [QueryKey, unknown][];

type CardChange = (card: AlbumCard) => AlbumCard;

const changeCardIn =
  (cardId: string, change: CardChange) => (pages: InfiniteData<AlbumCardsPage> | undefined) =>
    pages && {
      ...pages,
      pages: pages.pages.map((page) => ({
        ...page,
        data: page.data.map((card) => (card.cardId === cardId ? change(card) : card)),
      })),
    };

/** Guarda o cabeçalho e as listas de todas as abas do álbum, para desfazer a marcação que falhar (R11). */
export function snapshotAlbum(queryClient: QueryClient, albumId: string): AlbumCacheSnapshot {
  return queryClient.getQueriesData({ queryKey: albumDetailKeys.detail(albumId) });
}

export function restoreAlbum(
  queryClient: QueryClient,
  snapshot: AlbumCacheSnapshot | undefined,
): void {
  snapshot?.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
}

/** A carta aparece em mais de uma aba (Todas e a do status): todas as listas em cache mudam juntas. */
export function changeCard(
  queryClient: QueryClient,
  { albumId, cardId }: { albumId: string; cardId: string },
  change: CardChange,
): void {
  queryClient.setQueriesData<InfiniteData<AlbumCardsPage>>(
    { queryKey: albumDetailKeys.cardLists(albumId) },
    changeCardIn(cardId, change),
  );
}

export function changeCounts(
  queryClient: QueryClient,
  albumId: string,
  change: (counts: AlbumCardCounts) => AlbumCardCounts,
): void {
  queryClient.setQueryData<CollectionAlbum>(
    albumDetailKeys.detail(albumId),
    (album) => album && { ...album, counts: change(album.counts) },
  );
}

export function writeMarking(queryClient: QueryClient, { card, album }: CardMarking): void {
  const { cardId, ...holding } = card;
  changeCard(queryClient, { albumId: album.albumId, cardId }, (cached) => ({
    ...cached,
    ...holding,
  }));
  changeCounts(queryClient, album.albumId, () => album.counts);
}
