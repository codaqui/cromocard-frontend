import { useState } from 'react';

import { albumDetailTexts as texts } from '../album-detail.labels';
import { useMarkCard } from '../album-detail.queries';
import type { AlbumCardActions } from '../album-detail.types';

/** As ações das cartas do álbum e o aviso de erro ao salvar (R11, L9). */
export function useCardMarking(albumId: string) {
  const [notice, setNotice] = useState<string | null>(null);
  const { mutate } = useMarkCard(albumId, () => setNotice(texts.saveFailed));
  const actions: AlbumCardActions = {
    mark: (card, status) => mutate({ card, status }),
  };
  return { actions, notice, dismissNotice: () => setNotice(null) };
}
