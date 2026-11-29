import type { UseMutationResult } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { ApiError } from '@/lib/api-error';

export interface ConfirmedSaveControls<TInput> {
  isReviewing: boolean;
  isSaving: boolean;
  apiError: ApiError | null;
  review: (input: TInput) => void;
  saveNow: (input: TInput) => void;
  back: () => void;
  confirm: () => void;
}

type SaveMutation<TInput> = UseMutationResult<unknown, Error, TInput>;

function useSaveWithoutReview<TInput>(
  mutation: SaveMutation<TInput>,
  onSaved: (input: TInput) => void,
) {
  const savingRef = useRef(false);
  return (input: TInput) => {
    if (savingRef.current) return;
    savingRef.current = true;
    mutation.reset();
    mutation.mutate(input, {
      onSuccess: () => onSaved(input),
      onSettled: () => (savingRef.current = false),
    });
  };
}

export function useConfirmedSave<TInput>(
  mutation: SaveMutation<TInput>,
  onSaved: (input: TInput) => void,
): ConfirmedSaveControls<TInput> {
  const [pending, setPending] = useState<{ input: TInput } | null>(null);
  const saveNow = useSaveWithoutReview(mutation, onSaved);

  const review = (input: TInput) => {
    mutation.reset();
    setPending({ input });
  };

  const confirm = () => {
    if (!pending) return;
    const { input } = pending;
    mutation.mutate(input, { onSuccess: () => onSaved(input), onSettled: () => setPending(null) });
  };

  return {
    isReviewing: pending !== null,
    isSaving: mutation.isPending,
    apiError: mutation.error instanceof ApiError ? mutation.error : null,
    review,
    saveNow,
    back: () => setPending(null),
    confirm,
  };
}
