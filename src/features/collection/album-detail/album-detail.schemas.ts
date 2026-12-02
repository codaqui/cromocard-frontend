import { z } from '@/lib/zod';

export const MAX_CARD_QUANTITY = 999;
export const quantityMessage = `Informe um número inteiro de 1 a ${String(MAX_CARD_QUANTITY)}.`;

/** Espelha o `quantity` do validator do backend: só dígitos, de 1 a 999 (CCD017, R5). */
export const cardQuantitySchema = z
  .string()
  .trim()
  .regex(/^\d+$/, { error: quantityMessage })
  .transform(Number)
  .pipe(
    z
      .number()
      .min(1, { error: quantityMessage })
      .max(MAX_CARD_QUANTITY, { error: quantityMessage }),
  );
