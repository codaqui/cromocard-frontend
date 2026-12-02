import type { AlbumCardCounts, CardHolding, CollectionCardStatus } from './album-detail.types';

const QUANTITY_WHEN_MARKED: Record<CollectionCardStatus, number> = {
  OWNED: 1,
  MISSING: 0,
  DUPLICATE: 2,
};

const isOwned = (status: CollectionCardStatus) => status !== 'MISSING';

const shift = (before: boolean, after: boolean) => Number(after) - Number(before);

/** A previsão da tela segue a regra da API (Possuo = 1, Falta = 0, Repetida = 2); a resposta sempre prevalece. */
export function markedCard<T extends CardHolding>(card: T, status: CollectionCardStatus): T {
  return { ...card, status, quantity: QUANTITY_WHEN_MARKED[status] };
}

/** As abas contam cartas: Possuo inclui as repetidas, e Faltantes é o que sobra do total. */
export function countsAfterMarking(
  counts: AlbumCardCounts,
  from: CollectionCardStatus,
  to: CollectionCardStatus,
): AlbumCardCounts {
  const owned = counts.owned + shift(isOwned(from), isOwned(to));
  const duplicateCards = counts.duplicateCards + shift(from === 'DUPLICATE', to === 'DUPLICATE');
  return { ...counts, owned, missing: counts.all - owned, duplicateCards };
}
