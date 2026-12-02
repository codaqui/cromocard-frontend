import { z } from '@/lib/zod';

import type { AlbumRequestData } from './customer-requests.types';

export const ALBUM_TITLE_MAX_LENGTH = 160;
export const ALBUM_PUBLISHER_MAX_LENGTH = 120;

const required = (field: string) =>
  z
    .string()
    .trim()
    .min(1, { error: `Informe ${field}.` });

const optionalText = z
  .string()
  .trim()
  .transform((text) => text || null);

const totalCardsSchema = z
  .string()
  .trim()
  .regex(/^([1-9]\d*)?$/, { error: 'Informe o total de cartas em números.' })
  .transform((total) => (total ? Number(total) : null));

const yearSchema = required('o ano')
  .regex(/^(\d{4})?$/, { error: 'Informe o ano com 4 dígitos.' })
  .transform(Number);

const referenceUrlSchema = z
  .union([z.literal(''), z.url({ error: 'Informe um link que comece com http:// ou https://.' })])
  .transform((url) => url || null);

/** O formulário "Solicitar álbum" (CCD010, R3, R4, L4, L11): obrigatórios nome, editora, ano e franquia. */
export const albumRequestSchema = z
  .object({
    title: required('o nome do álbum').max(ALBUM_TITLE_MAX_LENGTH),
    totalCards: totalCardsSchema,
    year: yearSchema,
    publisher: required('a editora').max(ALBUM_PUBLISHER_MAX_LENGTH),
    categoryId: required('a franquia'),
    referenceUrl: referenceUrlSchema,
    languageCode: optionalText,
    coverUrl: optionalText,
  })
  .transform((album): AlbumRequestData => album);

export type AlbumRequestFormValues = z.input<typeof albumRequestSchema>;

export const emptyAlbumRequest: AlbumRequestFormValues = {
  title: '',
  totalCards: '',
  year: '',
  publisher: '',
  categoryId: '',
  referenceUrl: '',
  languageCode: '',
  coverUrl: '',
};
