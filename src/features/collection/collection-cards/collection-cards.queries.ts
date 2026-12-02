import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { writeMarking } from '../album-detail/album-detail.cache';
import { albumDetailKeys } from '../album-detail/album-detail.keys';
import { cardSearchKeys } from '../card-search/card-search.queries';
import type { CardSearchResult } from '../card-search/card-search.types';
import { collectionCardsApi } from './collection-cards.api';
import type { AddedCard, CardQuantityChange, CollectionCard } from './collection-cards.types';

export const collectionCardsKeys = {
  all: ['collection-cards'] as const,
  holding: (cardId: string) => [...collectionCardsKeys.all, cardId] as const,
};

export function useCollectionCardHolding(cardId: string, enabled: boolean) {
  return useQuery({
    queryKey: collectionCardsKeys.holding(cardId),
    queryFn: () => collectionCardsApi.holding(cardId),
    enabled,
  });
}

function markSearchResults(queryClient: QueryClient, { cardId, status, quantity }: CollectionCard) {
  queryClient.setQueriesData<CardSearchResult[]>({ queryKey: cardSearchKeys.all }, (results) =>
    results?.map((found) =>
      found.id === cardId ? { ...found, inCollection: { status, quantity } } : found,
    ),
  );
}

/** A carta muda na hora nas buscas, no perfil e no detalhe do álbum dela; os detalhes de álbum recarregam (R4, L10). */
function writeAddedCard(queryClient: QueryClient, { card, album }: AddedCard) {
  queryClient.setQueryData(collectionCardsKeys.holding(card.cardId), card);
  markSearchResults(queryClient, card);
  if (album) writeMarking(queryClient, { card, album });
  void queryClient.invalidateQueries({ queryKey: albumDetailKeys.all });
}

/** Se a carta já estava na coleção (409, L12) ou mudou em outra aba, a busca e o perfil leem de novo. */
function refreshCard(queryClient: QueryClient, cardId: string) {
  void queryClient.invalidateQueries({ queryKey: cardSearchKeys.all });
  void queryClient.invalidateQueries({ queryKey: collectionCardsKeys.holding(cardId) });
}

type CardRequest = (change: CardQuantityChange) => Promise<AddedCard>;

function useCollectionCardMutation(request: CardRequest) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: CardQuantityChange) => request(change),
    onSuccess: (added) => writeAddedCard(queryClient, added),
    onError: (_error, { cardId }) => refreshCard(queryClient, cardId),
  });
}

export const useAddCardToCollection = () => useCollectionCardMutation(collectionCardsApi.add);

/** "Atualizar quantidade" grava pelo `PATCH` da CCD017 e atualiza a carta do mesmo jeito que adicionar (CCD036, R8). */
export const useUpdateCardQuantity = () =>
  useCollectionCardMutation(collectionCardsApi.updateQuantity);
