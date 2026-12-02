import { useState } from 'react';
import { useNavigate } from 'react-router';

import type { ApiError } from '@/lib/api-error';
import { loginAfterAccountDeletedPath } from '@/routes/paths';

import { deleteAccountTexts } from '../../users.labels';
import { useDeleteMe } from '../../users.queries';
import { toDeleteMeInput } from './deleteMeInput';

const CONFIRMATION_ERRORS = ['CONFIRMATION_REQUIRED', 'CURRENT_PASSWORD_INCORRECT'];

function messageFor(error: ApiError | null): string | undefined {
  if (error && CONFIRMATION_ERRORS.includes(error.code))
    return deleteAccountTexts.confirmationRequired;
  return error?.message;
}

export function useDeleteAccountForm(onClose: () => void) {
  const [confirmation, setConfirmation] = useState('');
  const [aware, setAware] = useState(false);
  const deleteMe = useDeleteMe();
  const navigate = useNavigate();

  return {
    confirmation,
    setConfirmation,
    aware,
    setAware,
    canConfirm: aware && confirmation.length > 0 && !deleteMe.isPending,
    errorMessage: messageFor(deleteMe.error),
    submit: () =>
      deleteMe.mutate(toDeleteMeInput(confirmation), {
        onSuccess: () => void navigate(loginAfterAccountDeletedPath, { replace: true }),
      }),
    close: () => {
      deleteMe.reset();
      setConfirmation('');
      setAware(false);
      onClose();
    },
  };
}

export type DeleteAccountForm = ReturnType<typeof useDeleteAccountForm>;
