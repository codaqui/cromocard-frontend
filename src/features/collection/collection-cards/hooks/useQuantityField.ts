import { useState } from 'react';

import { cardQuantitySchema } from '../collection-cards.schemas';

/** O campo de quantidade de um resultado: o valor fora de 1 a 999 fica no campo com o erro e nada é salvo (R5). */
export function useQuantityField(initial: number) {
  const [value, setValue] = useState(String(initial));
  const [error, setError] = useState<string>();
  const submit = (onValid: (quantity: number) => void) => {
    const parsed = cardQuantitySchema.safeParse(value);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message);
    setError(undefined);
    return onValid(parsed.data);
  };
  const change = (next: string) => {
    setValue(next);
    setError(undefined);
  };
  return { value, error, change, submit };
}

export type QuantityField = ReturnType<typeof useQuantityField>;
