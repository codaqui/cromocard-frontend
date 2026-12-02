import { markedCard } from './album-detail.marking';
import type { AlbumCardCounts, CardHolding, CollectionCardStatus } from './album-detail.types';

const FULL_PERCENTAGE = 100;

export interface AvailableProgress {
  available: true;
  ownedCards: number;
  totalCards: number;
  /** O total do álbum menos as possuídas, contando as cartas nunca marcadas (L4). */
  missingCards: number;
  /** Inteiro arredondado para baixo: 100% só com o álbum completo (L3). */
  percentage: number;
}

/** Álbum sem total de cartas cadastrado: "Progresso indisponível" (R6, FA 1). */
export interface UnavailableProgress {
  available: false;
  ownedCards: number;
}

export type AlbumProgress = AvailableProgress | UnavailableProgress;

/**
 * Possuídas (Possuo e Repetida, cada carta uma vez) sobre o total cadastrado do álbum (R2, L1, L2), pelos inteiros:
 * o `progressPercentage` de 2 casas da marcação não entra na tela.
 */
export function albumProgressOf(
  totalCards: number,
  { owned }: Pick<AlbumCardCounts, 'owned'>,
): AlbumProgress {
  if (totalCards <= 0) return { available: false, ownedCards: owned };
  const counted = Math.min(owned, totalCards);
  return {
    available: true,
    ownedCards: owned,
    totalCards,
    missingCards: totalCards - counted,
    percentage: Math.floor((counted * FULL_PERCENTAGE) / totalCards),
  };
}

const extraCopiesOf = ({ status, quantity }: CardHolding) =>
  status === 'DUPLICATE' ? quantity - 1 : 0;

/** A previsão da marcação também move as cópias a mais do cabeçalho (R8, R10); a resposta da API prevalece. */
export function extraCopiesAfterMarking(
  counts: AlbumCardCounts,
  card: CardHolding,
  status: CollectionCardStatus,
): AlbumCardCounts {
  const extraCopies =
    counts.extraCopies - extraCopiesOf(card) + extraCopiesOf(markedCard(card, status));
  return { ...counts, extraCopies };
}
