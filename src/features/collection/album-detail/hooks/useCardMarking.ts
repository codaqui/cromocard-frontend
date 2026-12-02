import { useState } from 'react';

import { albumDetailTexts as texts } from '../album-detail.labels';
import { useMarkCard, useSavingCards, useSetCardQuantity } from '../album-detail.queries';
import type { AlbumCardActions } from '../album-detail.types';

/** As ações das cartas do álbum e o aviso de erro ao salvar (CCD014 R11; CCD017 R6). */
export function useCardMarking(albumId: string) {
  const [notice, setNotice] = useState<string | null>(null);
  const markCard = useMarkCard(albumId, () => setNotice(texts.saveFailed));
  const changeQuantity = useSetCardQuantity(albumId, (error) => setNotice(error.message));
  const actions: AlbumCardActions = {
    mark: (card, status) => markCard.mutate({ card, status }),
    setQuantity: (card, quantity) => changeQuantity.mutate({ card, quantity }),
    isSaving: useSavingCards(albumId),
  };
  return { actions, notice, dismissNotice: () => setNotice(null) };
}
