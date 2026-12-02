import type { UseMutationResult } from '@tanstack/react-query';
import { useState } from 'react';

import { useSingleFlight } from '@/hooks/useSingleFlight';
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

function useSingleSave<TInput>(mutation: SaveMutation<TInput>, onSaved: (input: TInput) => void) {
  const singleFlight = useSingleFlight();

  return (input: TInput, onSettled?: () => void) =>
    singleFlight((release) => {
      mutation.reset();
      mutation.mutate(input, {
        onSuccess: () => onSaved(input),
        onSettled: () => {
          release();
          onSettled?.();
        },
      });
    });
}

export function useConfirmedSave<TInput>(
  mutation: SaveMutation<TInput>,
  onSaved: (input: TInput) => void,
): ConfirmedSaveControls<TInput> {
  const [pending, setPending] = useState<{ input: TInput } | null>(null);
  const save = useSingleSave(mutation, onSaved);

  const review = (input: TInput) => {
    mutation.reset();
    setPending({ input });
  };

  const confirm = () => {
    if (pending) save(pending.input, () => setPending(null));
  };

  return {
    isReviewing: pending !== null,
    isSaving: mutation.isPending,
    apiError: mutation.error instanceof ApiError ? mutation.error : null,
    review,
    saveNow: (input) => save(input),
    back: () => setPending(null),
    confirm,
  };
}
