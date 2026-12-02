import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import type { ApiError } from '@/lib/api-error';

import { type ChangePasswordInput, changePasswordSchema } from '../auth.schemas';

const CURRENT_PASSWORD_INCORRECT = 'CURRENT_PASSWORD_INCORRECT';

export function useChangePasswordForm(
  onSubmit: (input: ChangePasswordInput) => void,
  apiError: ApiError | null,
) {
  const { register, handleSubmit, control, formState } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const currentPasswordIncorrect = apiError?.code === CURRENT_PASSWORD_INCORRECT;

  return {
    register,
    errors: formState.errors,
    submit: (event: FormEvent) => void handleSubmit(onSubmit)(event),
    newPassword: useWatch({ control, name: 'newPassword' }),
    currentPasswordIncorrect,
    formError: apiError && !currentPasswordIncorrect ? apiError.message : undefined,
  };
}
