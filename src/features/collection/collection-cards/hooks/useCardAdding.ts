import { useState } from 'react';

import { collectionCardsTexts as texts } from '../collection-cards.labels';
import { useAddCardToCollection } from '../collection-cards.queries';
import type { AddCardNotice } from '../collection-cards.types';

/** Adicionar uma carta à coleção e o aviso de sucesso (L6) ou de erro (L12). */
export function useCardAdding() {
  const [notice, setNotice] = useState<AddCardNotice | null>(null);
  const mutation = useAddCardToCollection();
  const add = (cardId: string) =>
    mutation.mutate(cardId, {
      onSuccess: () => setNotice({ message: texts.added, tone: 'success' }),
      onError: () => setNotice({ message: texts.failed, tone: 'danger' }),
    });
  return {
    add,
    addingCardId: mutation.isPending ? mutation.variables : undefined,
    notice,
    dismissNotice: () => setNotice(null),
  };
}
