import {
  keepPreviousData,
  type QueryClient,
  useInfiniteQuery,
  useMutation,
  useMutationState,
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
  AlbumCardsFilter,
  AlbumCardsPage,
  CardMarking,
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

export function useAlbumCards(albumId: string, filter: AlbumCardsFilter) {
  return useInfiniteQuery({
    queryKey: albumDetailKeys.cards(albumId, filter),
    queryFn: ({ pageParam }) => albumDetailApi.cards(albumId, filter, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPageOf,
    placeholderData: keepPreviousData,
  });
}

export interface MarkCardInput {
  card: AlbumCard;
  status: CollectionCardStatus;
}

export interface CardQuantityInput {
  card: AlbumCard;
  quantity: number;
}

interface CardInput {
  card: AlbumCard;
}

/**
 * As ações das cartas do álbum vão para a API uma de cada vez, na ordem dos cliques; só a última grava a resposta e
 * recarrega as listas das abas (L14), para uma resposta antiga não desfazer um clique mais novo.
 */
function albumQueue(queryClient: QueryClient, albumId: string) {
  const mutationKey = albumDetailKeys.marking(albumId);
  const isLast = () => queryClient.isMutating({ mutationKey }) === 1;
  return {
    mutationKey,
    scope: { id: mutationKey.join(':') },
    onSuccess: (marking: CardMarking) => {
      if (isLast()) writeMarking(queryClient, marking);
    },
    onSettled: () => {
      if (!isLast()) return;
      void queryClient.invalidateQueries({ queryKey: albumDetailKeys.cardLists(albumId) });
      void queryClient.invalidateQueries({ queryKey: albumDetailKeys.categories(albumId) });
    },
  };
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

/** Marca a carta na hora (otimista, L9): a carta e as contagens mudam antes da resposta e voltam se a API falhar. */
export function useMarkCard(albumId: string, onFailed: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    ...albumQueue(queryClient, albumId),
    mutationFn: ({ card, status }: MarkCardInput) => albumDetailApi.mark(card.cardId, status),
    onMutate: (input) => markOptimistically(queryClient, albumId, input),
    onError: (_error, _input, snapshot) => {
      restoreAlbum(queryClient, snapshot);
      onFailed();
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

/**
 * Quantidade, "−" e lixeira só mudam a carta com a resposta (CCD017 R4 e R6; CCD018 R5 e R7): um valor recusado nunca
 * aparece como salvo.
 */
function useCardRequest<TInput extends CardInput>(
  albumId: string,
  request: (input: TInput) => Promise<CardMarking>,
  onFailed: (error: Error) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    ...albumQueue(queryClient, albumId),
    mutationFn: request,
    onError: onFailed,
  });
}

/** O "+" e o valor digitado gravam a quantidade da carta (CCD017, R3). */
export function useSetCardQuantity(albumId: string, onFailed: (error: Error) => void) {
  return useCardRequest(
    albumId,
    ({ card, quantity }: CardQuantityInput) => albumDetailApi.setQuantity(card.cardId, quantity),
    onFailed,
  );
}

/** O "−" tira uma unidade; com zero, a carta fica faltante (CCD018, R3 e R4). */
export function useDecrementCard(albumId: string, onFailed: (error: Error) => void) {
  return useCardRequest(
    albumId,
    ({ card }: CardInput) => albumDetailApi.decrement(card.cardId),
    onFailed,
  );
}

/** A lixeira confirmada zera a quantidade e deixa a carta faltante (CCD018, R3, L3). */
export function useRemoveCard(albumId: string, onFailed: (error: Error) => void) {
  return useCardRequest(
    albumId,
    ({ card }: CardInput) => albumDetailApi.remove(card.cardId),
    onFailed,
  );
}

type CardActionInput = { card: AlbumCard } | undefined;

/** As cartas com uma ação ainda na fila do álbum, para o controle de quantidade esperar a resposta. */
export function useSavingCards(albumId: string) {
  const savingIds = useMutationState({
    filters: { mutationKey: albumDetailKeys.marking(albumId), status: 'pending' },
    select: (mutation) => (mutation.state.variables as CardActionInput)?.card.cardId,
  });
  return (cardId: string) => savingIds.includes(cardId);
}
