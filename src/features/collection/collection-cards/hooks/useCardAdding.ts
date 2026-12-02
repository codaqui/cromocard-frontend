import { useState } from 'react';

import { collectionCardsTexts as texts } from '../collection-cards.labels';
import { useAddCardToCollection, useUpdateCardQuantity } from '../collection-cards.queries';
import type { AddCardNotice, CardQuantityChange } from '../collection-cards.types';

type CardMutation = ReturnType<typeof useAddCardToCollection>;

const savingCardOf = (mutation: CardMutation) =>
  mutation.isPending ? mutation.variables.cardId : undefined;

/**
 * Adicionar uma carta à coleção ou atualizar a quantidade dela, com o aviso de sucesso (CCD022 L6, CCD036 L5) ou de
 * erro (CCD022 L12, CCD036 L10).
 */
export function useCardAdding() {
  const [notice, setNotice] = useState<AddCardNotice | null>(null);
  const adding = useAddCardToCollection();
  const updating = useUpdateCardQuantity();
  const notify = (message: string, tone: AddCardNotice['tone']) => setNotice({ message, tone });
  const add = (change: CardQuantityChange) =>
    adding.mutate(change, {
      onSuccess: () => notify(texts.added, 'success'),
      onError: () => notify(texts.failed, 'danger'),
    });
  const updateQuantity = (change: CardQuantityChange) =>
    updating.mutate(change, {
      onSuccess: ({ card }) => notify(texts.quantityUpdated(card.quantity), 'success'),
      onError: () => notify(texts.updateFailed, 'danger'),
    });
  const savingCardId = savingCardOf(adding) ?? savingCardOf(updating);
  return { add, updateQuantity, savingCardId, notice, dismissNotice: () => setNotice(null) };
}
