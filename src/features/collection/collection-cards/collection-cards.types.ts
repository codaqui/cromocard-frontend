import type { CardHolding, CardMarking } from '../album-detail/album-detail.types';

export type CollectionCard = CardHolding & { cardId: string };

/** Resposta do `POST /collections/me/cards` (CCD022): a do `PATCH` da CCD014, com o álbum nulo na carta avulsa. */
export interface AddedCard {
  card: CollectionCard;
  album: CardMarking['album'] | null;
}

export interface CardQuantityChange {
  cardId: string;
  quantity: number;
}

export interface AddCardNotice {
  message: string;
  tone: 'success' | 'danger';
}
