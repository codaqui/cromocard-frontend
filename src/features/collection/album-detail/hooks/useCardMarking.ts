import { useState } from 'react';

import { albumDetailApi } from '../album-detail.api';
import { albumDetailTexts as texts } from '../album-detail.labels';
import { useCardRequest, useMarkCard, useSavingCards } from '../album-detail.queries';
import type { AlbumCard, AlbumCardActions } from '../album-detail.types';

interface CardInput {
  card: AlbumCard;
}

/** A lixeira pede confirmação antes de remover (CCD018, R9); "Cancelar" não chama a API. */
function useCardRemoval(albumId: string, onFailed: (error: Error) => void) {
  const [removing, setRemoving] = useState<AlbumCard | null>(null);
  const removeCard = useCardRequest(
    albumId,
    ({ card }: CardInput) => albumDetailApi.remove(card.cardId),
    onFailed,
  );
  const confirm = () => {
    if (removing) removeCard.mutate({ card: removing });
    setRemoving(null);
  };
  return { card: removing, ask: setRemoving, confirm, cancel: () => setRemoving(null) };
}

/** As ações das cartas do álbum e o aviso de erro ao salvar (CCD014 R11; CCD017 R6; CCD018 R7). */
export function useCardMarking(albumId: string) {
  const [notice, setNotice] = useState<string | null>(null);
  const showError = (error: Error) => setNotice(error.message);
  const markCard = useMarkCard(albumId, () => setNotice(texts.saveFailed));
  const changeQuantity = useCardRequest(
    albumId,
    ({ card, quantity }: CardInput & { quantity: number }) =>
      albumDetailApi.setQuantity(card.cardId, quantity),
    showError,
  );
  const decrementCard = useCardRequest(
    albumId,
    ({ card }: CardInput) => albumDetailApi.decrement(card.cardId),
    showError,
  );
  const removal = useCardRemoval(albumId, showError);
  const actions: AlbumCardActions = {
    mark: (card, status) => markCard.mutate({ card, status }),
    setQuantity: (card, quantity) => changeQuantity.mutate({ card, quantity }),
    decrement: (card) => decrementCard.mutate({ card }),
    askRemove: removal.ask,
    isSaving: useSavingCards(albumId),
  };
  return { actions, removal, notice, dismissNotice: () => setNotice(null) };
}
