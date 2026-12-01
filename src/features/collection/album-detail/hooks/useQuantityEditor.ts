import { type KeyboardEvent, useRef, useState } from 'react';

import { cardQuantitySchema } from '../album-detail.schemas';

const parseQuantity = (draft: string | null) => cardQuantitySchema.safeParse(draft ?? '');

/** O rascunho do campo; a ref diz se ele ainda está aberto, para o campo que sai da tela não confirmar de novo. */
function useQuantityDraft(quantity: number) {
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const open = useRef(false);
  return {
    draft,
    setDraft,
    error,
    setError,
    isOpen: () => open.current,
    start: () => {
      open.current = true;
      setDraft(String(quantity));
    },
    close: () => {
      open.current = false;
      setDraft(null);
      setError(undefined);
    },
  };
}

/**
 * O número da quantidade vira um campo ao ser clicado (CCD017, L4): Enter ou sair do campo confirma, Esc desiste, e o
 * valor fora de 1 a 999 fica no campo com o alerta, sem salvar (R5).
 */
export function useQuantityEditor(quantity: number, onSave: (quantity: number) => void) {
  const field = useQuantityDraft(quantity);
  const confirm = () => {
    if (!field.isOpen()) return;
    const parsed = parseQuantity(field.draft);
    if (!parsed.success) return field.setError(parsed.error.issues[0]?.message);
    field.close();
    if (parsed.data !== quantity) onSave(parsed.data);
  };
  const keys: Record<string, () => void> = { Enter: confirm, Escape: field.close };
  return {
    isEditing: field.draft !== null,
    draft: field.draft ?? '',
    error: field.error,
    start: field.start,
    change: field.setDraft,
    confirm,
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => keys[event.key]?.(),
  };
}

export type QuantityEditor = ReturnType<typeof useQuantityEditor>;
