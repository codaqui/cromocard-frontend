import { useState } from 'react';

import { albumDetailTexts as texts } from '../album-detail.labels';
import {
  useDecrementCard,
  useMarkCard,
  useRemoveCard,
  useSavingCards,
  useSetCardQuantity,
} from '../album-detail.queries';
import type { AlbumCard, AlbumCardActions } from '../album-detail.types';

/** A lixeira pede confirmação antes de remover (CCD018, R9); "Cancelar" não chama a API. */
function useCardRemoval(albumId: string, onFailed: (error: Error) => void) {
  const [removing, setRemoving] = useState<AlbumCard | null>(null);
  const removeCard = useRemoveCard(albumId, onFailed);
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
  const changeQuantity = useSetCardQuantity(albumId, showError);
  const decrementCard = useDecrementCard(albumId, showError);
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
