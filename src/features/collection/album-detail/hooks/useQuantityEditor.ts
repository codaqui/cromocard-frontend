import { type KeyboardEvent, useRef, useState } from 'react';

import { cardQuantitySchema } from '../album-detail.schemas';

/**
 * O rascunho do campo; a ref guarda o valor aberto (ou `null` com o campo fechado), para o campo que sai da tela não
 * confirmar de novo.
 */
function useQuantityDraft(quantity: number) {
  const [draft, setDraftState] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const openDraft = useRef<string | null>(null);
  const setDraft = (value: string | null) => {
    openDraft.current = value;
    setDraftState(value);
  };
  return {
    draft,
    error,
    setError,
    openDraft: () => openDraft.current,
    change: (value: string) => setDraft(value),
    start: () => setDraft(String(quantity)),
    close: () => {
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
    const draft = field.openDraft();
    if (draft === null) return;
    const parsed = cardQuantitySchema.safeParse(draft);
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
    change: field.change,
    confirm,
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => keys[event.key]?.(),
  };
}

export type QuantityEditor = ReturnType<typeof useQuantityEditor>;
