import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useAuth } from '@/hooks/useAuth';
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

/**
 * Encerra a sessão com o login como destino: sem ele, a guarda de Configurações manda quem saiu para a home e o aviso
 * de conta excluída se perde.
 */
function useDeletion() {
  const deleteMe = useDeleteMe();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const remove = (confirmation: string) =>
    deleteMe.mutate(toDeleteMeInput(confirmation), {
      onSuccess: () => {
        signOut(loginAfterAccountDeletedPath);
        void navigate(loginAfterAccountDeletedPath, { replace: true });
      },
    });
  return { deleteMe, remove };
}

export function useDeleteAccountForm(onClose: () => void) {
  const [confirmation, setConfirmation] = useState('');
  const [aware, setAware] = useState(false);
  const { deleteMe, remove } = useDeletion();

  return {
    confirmation,
    setConfirmation,
    aware,
    setAware,
    canConfirm: aware && confirmation.length > 0 && !deleteMe.isPending,
    errorMessage: messageFor(deleteMe.error),
    submit: () => remove(confirmation),
    close: () => {
      deleteMe.reset();
      setConfirmation('');
      setAware(false);
      onClose();
    },
  };
}

export type DeleteAccountForm = ReturnType<typeof useDeleteAccountForm>;
