import {
  keepPreviousData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { albumDetailApi } from './album-detail.api';
import {
  changeCard,
  changeCounts,
  restoreAlbum,
  snapshotAlbum,
  writeMarking,
} from './album-detail.cache';
import { albumDetailKeys } from './album-detail.keys';
import { countsAfterMarking, markedCard } from './album-detail.marking';
import { extraCopiesAfterMarking } from './album-detail.progress';
import type {
  AlbumCard,
  AlbumCardsPage,
  CardStatusTab,
  CollectionCardStatus,
} from './album-detail.types';

export { albumDetailKeys } from './album-detail.keys';

const nextPageOf = ({ meta }: AlbumCardsPage) =>
  meta.page < meta.totalPages ? meta.page + 1 : undefined;

export function useCollectionAlbum(albumId: string) {
  return useQuery({
    queryKey: albumDetailKeys.detail(albumId),
    queryFn: () => albumDetailApi.get(albumId),
  });
}

export function useAlbumCards(albumId: string, tab: CardStatusTab) {
  return useInfiniteQuery({
    queryKey: albumDetailKeys.cards(albumId, tab),
    queryFn: ({ pageParam }) => albumDetailApi.cards(albumId, tab, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPageOf,
    placeholderData: keepPreviousData,
  });
}

export interface MarkCardInput {
  card: AlbumCard;
  status: CollectionCardStatus;
}

async function markOptimistically(
  queryClient: QueryClient,
  albumId: string,
  { card, status }: MarkCardInput,
) {
  await queryClient.cancelQueries({ queryKey: albumDetailKeys.detail(albumId) });
  const snapshot = snapshotAlbum(queryClient, albumId);
  changeCard(queryClient, { albumId, cardId: card.cardId }, (cached) => markedCard(cached, status));
  changeCounts(queryClient, albumId, (counts) =>
    extraCopiesAfterMarking(countsAfterMarking(counts, card.status, status), card, status),
  );
  return snapshot;
}

/**
 * Marca a carta na hora (otimista, L9): a carta e as contagens das abas mudam antes da resposta e voltam ao que eram
 * se a API falhar. As marcações do álbum vão uma de cada vez, na ordem dos cliques, e só a última grava a resposta e
 * recarrega as listas das abas (L14), para uma resposta antiga não desfazer um clique mais novo.
 */
export function useMarkCard(albumId: string, onFailed: () => void) {
  const queryClient = useQueryClient();
  const mutationKey = albumDetailKeys.marking(albumId);
  const isLastMarking = () => queryClient.isMutating({ mutationKey }) === 1;
  return useMutation({
    mutationKey,
    scope: { id: mutationKey.join(':') },
    mutationFn: ({ card, status }: MarkCardInput) => albumDetailApi.mark(card.cardId, status),
    onMutate: (input) => markOptimistically(queryClient, albumId, input),
    onError: (_error, _input, snapshot) => {
      restoreAlbum(queryClient, snapshot);
      onFailed();
    },
    onSuccess: (marking) => {
      if (isLastMarking()) writeMarking(queryClient, marking);
    },
    onSettled: () => {
      if (!isLastMarking()) return;
      void queryClient.invalidateQueries({ queryKey: albumDetailKeys.cardLists(albumId) });
    },
  });
}

/** Reseta o progresso do álbum (CCD035) e recarrega o cabeçalho e as listas das abas, que voltam em 0% (R4, R7). */
export function useResetAlbumProgress(albumId: string, onReset: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => albumDetailApi.reset(albumId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: albumDetailKeys.detail(albumId) });
      onReset();
    },
  });
}
