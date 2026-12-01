import { z } from '@/lib/zod';

import type { CardRequestData } from './customer-requests.types';

/** Valor do álbum para "Carta avulsa (sem álbum)": a API recebe `albumId: null`. */
export const LOOSE_CARD = 'avulsa';

export const CARD_NAME_MAX_LENGTH = 160;
export const CARD_NUMBER_MAX_LENGTH = 20;

const required = (field: string) =>
  z
    .string()
    .trim()
    .min(1, { error: `Informe ${field}.` });

const releaseYearSchema = z
  .string()
  .trim()
  .regex(/^(\d{4})?$/, { error: 'Informe o ano com 4 dígitos.' })
  .transform((year) => (year ? Number(year) : null));

export const cardRequestSchema = z
  .object({
    name: required('o nome da carta').max(CARD_NAME_MAX_LENGTH),
    number: required('o número').max(CARD_NUMBER_MAX_LENGTH),
    releaseYear: releaseYearSchema,
    albumId: required('o álbum'),
    categoryId: required('a franquia'),
    rarityId: required('a raridade'),
    languageId: required('o idioma'),
    frontImageUrl: required('a foto da frente'),
    backImageUrl: z.string(),
  })
  .transform(({ albumId, backImageUrl, ...card }): CardRequestData => ({
    ...card,
    albumId: albumId === LOOSE_CARD ? null : albumId,
    backImageUrl: backImageUrl || null,
  }));

export type CardRequestFormValues = z.input<typeof cardRequestSchema>;

export const emptyCardRequest: CardRequestFormValues = {
  name: '',
  number: '',
  releaseYear: '',
  albumId: '',
  categoryId: '',
  rarityId: '',
  languageId: '',
  frontImageUrl: '',
  backImageUrl: '',
};
