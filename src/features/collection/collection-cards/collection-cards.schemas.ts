import { z } from '@/lib/zod';

export const MAX_ADDED_QUANTITY = 999;
const quantityMessage = `Informe um número inteiro de 1 a ${String(MAX_ADDED_QUANTITY)}.`;

/** Espelha o `quantity` do validator de adicionar carta: só dígitos, de 1 a 999 (CCD036, R5, L4). */
export const cardQuantitySchema = z
  .string()
  .trim()
  .regex(/^\d+$/, { error: quantityMessage })
  .transform(Number)
  .pipe(
    z
      .number()
      .min(1, { error: quantityMessage })
      .max(MAX_ADDED_QUANTITY, { error: quantityMessage }),
  );
