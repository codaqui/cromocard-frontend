import { zodResolver } from '@hookform/resolvers/zod';
import { type FormEvent, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { useApiFieldErrors } from '@/hooks/useApiFieldErrors';
import type { ApiError } from '@/lib/api-error';

import {
  type ProfileFormValues,
  profileFormSchema,
  profileFormValuesOf,
  requiredUsernameError,
  updateMeInputOf,
} from '../profile.schemas';
import type { MyProfile, UpdateMeInput } from '../users.types';

const PROFILE_FIELDS = ['name', 'username', 'phone', 'bio'] as const;

export interface PersonalInfoFormOptions {
  me: MyProfile;
  onSubmit: (input: UpdateMeInput) => void;
  apiError: ApiError | null;
}

export function usePersonalInfoForm({ me, onSubmit, apiError }: PersonalInfoFormOptions) {
  const saved = useMemo(() => profileFormValuesOf(me), [me]);
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    values: saved,
  });
  const formError = useApiFieldErrors(apiError, PROFILE_FIELDS, form.setError);
  const bio = useWatch({ control: form.control, name: 'bio' });

  const save = (values: ProfileFormValues) => {
    const usernameError = requiredUsernameError(values, me);
    if (usernameError) return form.setError('username', { message: usernameError });
    return onSubmit(updateMeInputOf(values));
  };

  return {
    register: form.register,
    errors: form.formState.errors,
    bioLength: bio.length,
    formError,
    submit: (event: FormEvent) => void form.handleSubmit(save)(event),
    discard: () => form.reset(saved),
  };
}
