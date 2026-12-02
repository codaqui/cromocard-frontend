import { z } from '@/lib/zod';

export const STORE_NAME_MAX_LENGTH = 160;
export const STORE_BIO_MAX_LENGTH = 300;

const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const LOGO_MAX_BYTES = 4 * 1024 * 1024;

export const ACCEPTED_LOGO_TYPES = LOGO_TYPES.join(',');

export const isAcceptedLogo = (file: File) =>
  LOGO_TYPES.includes(file.type) && file.size <= LOGO_MAX_BYTES;

const emptyAsNull = (text: string) => (text === '' ? null : text);

export const sellerProfileSchema = z.object({
  storeName: z
    .string()
    .trim()
    .min(1, { error: 'Informe o nome da loja' })
    .max(STORE_NAME_MAX_LENGTH, { error: `Use até ${STORE_NAME_MAX_LENGTH} caracteres` }),
  bio: z
    .string()
    .trim()
    .max(STORE_BIO_MAX_LENGTH, { error: `Use até ${STORE_BIO_MAX_LENGTH} caracteres` })
    .transform(emptyAsNull),
  avatarUrl: z.url().nullable(),
});

export type SellerProfileFormValues = z.input<typeof sellerProfileSchema>;
export type SellerProfileFormOutput = z.output<typeof sellerProfileSchema>;
